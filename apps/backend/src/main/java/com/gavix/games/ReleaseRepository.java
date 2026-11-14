package com.gavix.games;

import com.gavix.shared.ApiException;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.*;
import java.util.function.Supplier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.ObjectMapper;

@Repository
class ReleaseRepository {
    record Row(GameDtos.Release view, UUID owner, String key, String session, UUID lease, int attempts, Instant retainUntil) {}
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    private final ObjectMapper json;
    ReleaseRepository(JdbcTemplate db, PlatformTransactionManager manager, ObjectMapper json) { this.db = db; this.tx = new TransactionTemplate(manager); this.json = json; }
    private <T> T transaction(Supplier<T> work) { return tx.execute(status -> work.get()); }
    private Row map(ResultSet r, int index) throws SQLException {
        return new Row(new GameDtos.Release(r.getObject("id", UUID.class), r.getObject("game_id", UUID.class),
                r.getString("title"), r.getString("description"), r.getString("category"), r.getString("platform"),
                r.getBoolean("ai_assisted"), r.getString("version_label"), r.getString("file_name"), r.getLong("file_bytes"),
                r.getString("sha256"), r.getString("state"), r.getString("reason"), r.getTimestamp("created_at").toInstant(),
                r.getTimestamp("expires_at").toInstant(), r.getArray("categories")==null ? List.of(r.getString("category")) : List.of((String[]) r.getArray("categories").getArray()),
                r.getTimestamp("updated_at").toInstant(), r.getBoolean("html_ready"), r.getString("entry_point"),
                json.readValue(r.getString("presentation"),GamePresentation.class), r.getString("job_stage"),
                r.getTimestamp("processing_started_at")==null ? null : r.getTimestamp("processing_started_at").toInstant(),
                r.getTimestamp("next_attempt_at").toInstant(),r.getInt("attempts"),r.getString("review_note")), r.getObject("owner_id", UUID.class), r.getString("storage_key"),
                r.getString("upload_session"), r.getObject("lease_token", UUID.class), r.getInt("attempts"), r.getTimestamp("retain_until").toInstant());
    }
    Optional<Row> findRequest(UUID owner, UUID request) {
        return db.query("SELECT * FROM game_releases WHERE owner_id=? AND client_request_id=?", this::map, owner, request).stream().findFirst();
    }
    Row get(UUID id) {
        return db.query("SELECT * FROM game_releases WHERE id=?", this::map, id).stream().findFirst()
                .orElseThrow(() -> new ApiException(404, "RELEASE_NOT_FOUND"));
    }
    Row owned(UUID id, UUID owner) {
        Row row = get(id);
        if (!row.owner().equals(owner)) throw new ApiException(404, "RELEASE_NOT_FOUND");
        return row;
    }
    Row reserve(UUID owner, GameDtos.Create body, String fileId) {
        return transaction(() -> {
            // Serialize quota reservations across API instances; no Redis required for the beta.
            db.queryForObject("SELECT pg_advisory_xact_lock(74201012)", Object.class);
            var existing = findRequest(owner, body.clientRequestId());
            if (existing.isPresent()) return existing.get();
            long total = db.queryForObject("SELECT coalesce(sum(file_bytes),0) FROM game_releases WHERE state <> 'DELETED'", Long.class);
            long used = db.queryForObject("SELECT coalesce(sum(file_bytes),0) FROM game_releases WHERE owner_id=? AND state <> 'DELETED'", Long.class, owner);
            int pending = db.queryForObject("SELECT count(*) FROM game_releases WHERE owner_id=? AND state IN ('CREATING','UPLOADING')", Integer.class, owner);
            if (total + body.bytes() > DriveProperties.TOTAL_QUOTA || used + body.bytes() > DriveProperties.USER_QUOTA || pending >= 2)
                throw new ApiException(409, "STORAGE_QUOTA_EXCEEDED");
            UUID game = body.gameId() == null ? UUID.randomUUID() : body.gameId();
            if (body.gameId() == null) db.update("INSERT INTO games(id,owner_id) VALUES (?,?)", game, owner);
            else if (!Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM games WHERE id=? AND owner_id=?)", Boolean.class, game, owner)))
                throw new ApiException(404, "GAME_NOT_FOUND");
            if (Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM game_releases WHERE game_id=? AND version_label=?)", Boolean.class, game, body.versionLabel())))
                throw new ApiException(409, "VERSION_EXISTS");
            UUID id = UUID.randomUUID();
            db.update("""
                INSERT INTO game_releases(id,game_id,owner_id,client_request_id,title,description,category,platform,
                    ai_assisted,version_label,file_name,file_bytes,sha256,storage_key,state,categories,entry_point,presentation)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,'CREATING',?::text[],?,?::jsonb)
                """, id, game, owner, body.clientRequestId(), body.title().strip(), body.description().strip(), body.category(),
                    body.platform(), body.aiAssisted(), body.versionLabel(), body.fileName(), body.bytes(), body.sha256(), fileId,
                    GameCategories.sqlArray(GameCategories.resolve(body.category(),body.categories())),body.entryPoint(),
                    json.writeValueAsString(GamePresentation.orEmpty(body.presentation())));
            return get(id);
        });
    }
    void uploadReady(UUID id, String encrypted) {
        db.update("UPDATE game_releases SET state='UPLOADING', upload_session=?,updated_at=now() WHERE id=? AND state='CREATING'", encrypted, id);
    }
    void queue(UUID id) {
        db.update("UPDATE game_releases SET state='QUEUED',upload_session=NULL,updated_at=now(),next_attempt_at=now() WHERE id=? AND state='UPLOADING' AND expires_at>now()", id);
    }
    void discard(UUID id, String reason) {
        db.update("""
                UPDATE game_releases SET state='DELETE_PENDING',reason=?,upload_session=NULL,updated_at=now(),
                    next_attempt_at=now() WHERE id=? AND state NOT IN ('DELETED','DELETE_PENDING')
                """, reason, id);
        // Preserve any in-flight worker lease. It may be publishing; cleanup follows that attempt.
    }
    GameDtos.Page page(UUID owner, boolean moderation, String query, String category, String type, int page) {
        return page(owner,moderation,query,category,type,page,null);
    }
    GameDtos.Page page(UUID owner, boolean moderation, String query, String category, String type, int page, UUID game) {
        if (page < 0 || page > 1000) throw new ApiException(422, "INVALID_PAGE");
        List<Object> args = new ArrayList<>();
        String where;
        if (owner != null) { where = "r.owner_id=?"; args.add(owner); }
        else if (moderation) where = "r.state='AWAITING_REVIEW'";
        else where = "r.state='PUBLISHED' AND g.current_release_id=r.id AND u.status='ACTIVE'";
        if (game != null) { where += " AND r.game_id=?"; args.add(game); }
        if (query != null && !query.isBlank()) { where += " AND position(lower(?) in lower(r.title))>0"; args.add(query.substring(0, Math.min(query.length(),100))); }
        if (category != null && !category.isBlank()) { where += " AND ?=ANY(coalesce(r.categories,ARRAY[r.category]))"; args.add(category); }
        if ("ai".equals(type)) where += " AND r.ai_assisted";
        if ("browser".equals(type)) where += " AND r.platform='HTML5' AND r.html_ready";
        args.add(page * 20);
        var rows = db.query("SELECT r.* FROM game_releases r JOIN games g ON g.id=r.game_id JOIN users u ON u.id=r.owner_id WHERE "
                + where + " ORDER BY r.created_at DESC,r.id LIMIT 21 OFFSET ?", this::map, args.toArray());
        return new GameDtos.Page(rows.stream().limit(20).map(Row::view).toList(), page, rows.size()>20);
    }
    Row current(UUID game) {
        return db.query("""
                SELECT r.* FROM game_releases r JOIN games g ON g.current_release_id=r.id
                JOIN users u ON u.id=r.owner_id WHERE g.id=? AND r.state='PUBLISHED' AND u.status='ACTIVE'
                """, this::map, game).stream().findFirst().orElseThrow(() -> new ApiException(404,"GAME_NOT_FOUND"));
    }
    boolean ownerActive(Row row) {
        return Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM users WHERE id=? AND status='ACTIVE' AND email_verified_at IS NOT NULL)", Boolean.class, row.owner()));
    }
    Row review(UUID id, UUID reviewer, boolean approved) {
        return review(id,reviewer,approved,null);
    }
    Row review(UUID id, UUID reviewer, boolean approved, String note) {
        return transaction(() -> {
            var rows = db.query("SELECT * FROM game_releases WHERE id=? FOR UPDATE", this::map, id);
            if (rows.isEmpty()) throw new ApiException(404, "RELEASE_NOT_FOUND");
            Row row = rows.getFirst();
            if (row.owner().equals(reviewer)) throw new ApiException(403, "SELF_REVIEW_DENIED");
            if (!row.view().state().equals("AWAITING_REVIEW")) throw new ApiException(409,"RELEASE_NOT_REVIEWABLE");
            db.update("UPDATE game_releases SET state=?,reason=?,reviewed_by=?,review_note=?,updated_at=now(),next_attempt_at=now(),attempts=0 WHERE id=?",
                    approved ? "PUBLISHING" : "DELETE_PENDING", approved ? null : "REJECTED_BY_REVIEW", reviewer, note, id);
            return get(id);
        });
    }
    Optional<Row> claim() {
        return transaction(() -> {
            db.update("""
                UPDATE game_releases r SET state='DELETE_PENDING',reason='OWNER_UNAVAILABLE',next_attempt_at=now()
                WHERE r.state='PUBLISHED' AND EXISTS (SELECT 1 FROM users u WHERE u.id=r.owner_id AND u.status<>'ACTIVE')
                """);
            db.update("""
                UPDATE game_releases SET state='DELETE_PENDING',reason='UPLOAD_EXPIRED',upload_session=NULL,next_attempt_at=now()
                WHERE state IN ('CREATING','UPLOADING') AND expires_at<now()
                """);
            var rows = db.query("""
                SELECT * FROM game_releases WHERE state IN ('QUEUED','SCANNING','PUBLISHING','DELETE_PENDING')
                AND next_attempt_at<=now() AND (lease_until IS NULL OR lease_until<now())
                ORDER BY next_attempt_at,created_at FOR UPDATE SKIP LOCKED LIMIT 1
                """, this::map);
            if (rows.isEmpty()) return Optional.empty();
            Row row = rows.getFirst();
            db.update("UPDATE game_releases SET state=?,lease_token=?,lease_until=now()+interval '10 minutes',processing_started_at=now(),updated_at=now(),attempts=attempts+1 WHERE id=?",
                    row.view().state().equals("QUEUED") ? "SCANNING" : row.view().state(), UUID.randomUUID(), row.view().id());
            return Optional.of(get(row.view().id()));
        });
    }
    void stage(Row row, String stage) {
        db.update("UPDATE game_releases SET job_stage=?,updated_at=now() WHERE id=? AND lease_token=? AND state=?",
                stage,row.view().id(),row.lease(),row.view().state());
    }
    void finish(Row row, String state, String reason, int retrySeconds) {
        db.update("""
            UPDATE game_releases SET state=?,reason=?,updated_at=now(),lease_token=NULL,lease_until=NULL,
                next_attempt_at=now()+make_interval(secs=>?) WHERE id=? AND lease_token=? AND state=?
            """, state, reason, retrySeconds, row.view().id(), row.lease(), row.view().state());
        // Cancellation can change state while the worker has external I/O in flight.
        db.update("UPDATE game_releases SET lease_token=NULL,lease_until=NULL WHERE id=? AND lease_token=?", row.view().id(), row.lease());
    }
    void htmlReady(Row row,long bytes) {
        db.update("UPDATE game_releases SET html_ready=true,html_bytes=? WHERE id=? AND lease_token=? AND state='SCANNING'",bytes,row.view().id(),row.lease());
    }
    void published(Row row) {
        transaction(() -> {
            int changed = db.update("""
                UPDATE game_releases SET state='PUBLISHED',reason=NULL,updated_at=now(),lease_token=NULL,lease_until=NULL
                WHERE id=? AND state='PUBLISHING' AND lease_token=? AND (platform<>'HTML5' OR html_ready)
                """, row.view().id(), row.lease());
            if (changed == 1) db.update("UPDATE games SET current_release_id=? WHERE id=?", row.view().id(), row.view().gameId());
            else finish(row, "DELETE_PENDING", "WITHDRAWN", 0);
            return null;
        });
    }
}
