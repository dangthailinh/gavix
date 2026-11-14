package com.gavix.games;

import com.gavix.shared.ApiException;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.UUID;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

@Repository
class DraftRepository {
    private final JdbcTemplate db;
    private final ObjectMapper json;
    DraftRepository(JdbcTemplate db, ObjectMapper json) { this.db = db; this.json = json; }

    private DraftDtos.Draft map(ResultSet row, int index) throws SQLException {
        UUID id = row.getObject("game_id", UUID.class);
        return new DraftDtos.Draft(id, id, row.getString("title"), row.getString("description"),
                row.getString("category"), row.getString("platform"), row.getBoolean("ai_assisted"),
                List.of((String[]) row.getArray("categories").getArray()), row.getLong("lock_version"),
                row.getTimestamp("created_at").toInstant(), row.getTimestamp("updated_at").toInstant(),
                json.readValue(row.getString("presentation"), GamePresentation.class));
    }

    DraftDtos.Draft owned(UUID owner, UUID game) {
        return db.query("SELECT * FROM game_drafts WHERE owner_id=? AND game_id=?", this::map, owner, game)
                .stream().findFirst().orElseThrow(() -> new ApiException(404, "DRAFT_NOT_FOUND"));
    }

    DraftDtos.Page page(UUID owner, int page) {
        if (page < 0 || page > 1000) throw new ApiException(422, "INVALID_PAGE");
        var rows = db.query("""
                SELECT * FROM game_drafts WHERE owner_id=?
                ORDER BY created_at DESC, game_id DESC LIMIT 21 OFFSET ?
                """, this::map, owner, page * 20);
        return new DraftDtos.Page(rows.stream().limit(20).toList(), page, rows.size() > 20);
    }

    @Transactional
    public DraftDtos.Draft create(UUID owner, UUID request, DraftDtos.Metadata body, String initialMetadata) {
        // Serialize this owner's count and request-key checks; no provider I/O inside the transaction.
        db.queryForObject("SELECT id FROM users WHERE id=? FOR UPDATE", UUID.class, owner);
        var previous = db.queryForList("SELECT game_id, initial_metadata FROM game_drafts WHERE owner_id=? AND client_request_id=?", owner, request);
        if (!previous.isEmpty()) {
            var row = previous.getFirst();
            if (!initialMetadata.equals(row.get("initial_metadata"))) throw new ApiException(409, "IDEMPOTENCY_CONFLICT");
            return owned(owner, (UUID) row.get("game_id"));
        }
        if (db.queryForObject("SELECT count(*) FROM game_drafts d WHERE owner_id=? AND NOT EXISTS(SELECT 1 FROM game_releases r WHERE r.game_id=d.game_id)", Integer.class, owner) >= 50)
            throw new ApiException(409, "DRAFT_LIMIT_REACHED");
        UUID game = UUID.randomUUID();
        db.update("INSERT INTO games(id,owner_id) VALUES (?,?)", game, owner);
        db.update("""
                INSERT INTO game_drafts(game_id,owner_id,client_request_id,initial_metadata,title,description,category,platform,ai_assisted,categories,presentation)
                VALUES (?,?,?,?,?,?,?,?,?,?::text[],?::jsonb)
                """, game, owner, request, initialMetadata, body.title(), body.description(), body.category(), body.platform(), body.aiAssisted(), GameCategories.sqlArray(body.categories()),json.writeValueAsString(GamePresentation.orEmpty(body.presentation())));
        return owned(owner, game);
    }
    @Transactional
    public DraftDtos.Draft fromRelease(UUID owner, GameDtos.Release release) {
        db.queryForObject("SELECT id FROM users WHERE id=? FOR UPDATE",UUID.class,owner);
        var body=new DraftDtos.Metadata(release.title(),release.description(),release.category(),release.platform(),
                release.aiAssisted(),release.categories(),release.presentation());
        db.update("""
                INSERT INTO game_drafts(game_id,owner_id,client_request_id,initial_metadata,title,description,category,platform,ai_assisted,categories,presentation)
                VALUES (?,?,?,?,?,?,?,?,?,?::text[],?::jsonb) ON CONFLICT(game_id) DO NOTHING
                """,release.gameId(),owner,UUID.randomUUID(),json.writeValueAsString(body),body.title(),body.description(),
                body.category(),body.platform(),body.aiAssisted(),GameCategories.sqlArray(body.categories()),json.writeValueAsString(body.presentation()));
        return owned(owner,release.gameId());
    }

    @Transactional
    public DraftDtos.Draft update(UUID owner, UUID game, long version, DraftDtos.Metadata body) {
        var updated = db.query("""
                UPDATE game_drafts SET title=?, description=?, category=?, platform=?, ai_assisted=?, categories=?::text[],
                    presentation=?::jsonb, lock_version=lock_version+1, updated_at=now()
                WHERE game_id=? AND owner_id=? AND lock_version=? RETURNING *
                """, this::map, body.title(), body.description(), body.category(), body.platform(), body.aiAssisted(), GameCategories.sqlArray(body.categories()), json.writeValueAsString(GamePresentation.orEmpty(body.presentation())), game, owner, version);
        if (updated.isEmpty()) {
            owned(owner, game);
            throw new ApiException(412, "DRAFT_VERSION_CONFLICT");
        }
        return updated.getFirst();
    }
}
