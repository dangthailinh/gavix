package com.gavix.games;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import com.gavix.shared.RasterImages;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class StudioMedia {
    static final int LIMIT = RasterImages.LIMIT;
    record Image(UUID id, String contentType, byte[] content) {}
    private final JdbcTemplate db;
    StudioMedia(JdbcTemplate db) { this.db = db; }

    void ownedGame(UUID owner, UUID game) {
        if (!Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM games WHERE id=? AND owner_id=?)",Boolean.class,game,owner)))
            throw new ApiException(404,"GAME_NOT_FOUND");
    }
    void validateReferences(UUID owner, UUID game, GamePresentation value) {
        var presentation = GamePresentation.orEmpty(value);
        Set<UUID> ids = new HashSet<>(presentation.screenshotIds());
        if (presentation.coverId()!=null) ids.add(presentation.coverId());
        for (UUID id: ids) {
            if (game==null || !Boolean.TRUE.equals(db.queryForObject(
                    "SELECT EXISTS(SELECT 1 FROM studio_media WHERE id=? AND game_id=? AND owner_id=?)",Boolean.class,id,game,owner)))
                throw new ApiException(422,"MEDIA_NOT_OWNED");
        }
    }
    @Transactional
    public UUID upload(UUID owner, UUID game, byte[] source) {
        ownedGame(owner,game);
        var image=RasterImages.normalize(source);
        byte[] normalized=image.content();
        String mime=image.contentType();
        db.queryForObject("SELECT id FROM users WHERE id=? FOR UPDATE",UUID.class,owner);
        var duplicate=db.query("SELECT id FROM studio_media WHERE game_id=? AND content=?", (r,n)->r.getObject("id",UUID.class),game,normalized);
        if (!duplicate.isEmpty()) return duplicate.getFirst();
        if (db.queryForObject("SELECT count(*) FROM studio_media WHERE game_id=?",Integer.class,game)>=30
                || db.queryForObject("SELECT count(*) FROM studio_media WHERE owner_id=?",Integer.class,owner)>=200)
            throw new ApiException(409,"MEDIA_QUOTA_EXCEEDED");
        UUID id=UUID.randomUUID();
        db.update("INSERT INTO studio_media(id,game_id,owner_id,content_type,content) VALUES (?,?,?,?,?)",id,game,owner,mime,normalized);
        return id;
    }
    Image read(AccountPrincipal actor, UUID id) {
        var images=db.query("""
                SELECT m.id,m.owner_id,m.content_type,m.content FROM studio_media m
                JOIN users u ON u.id=m.owner_id WHERE m.id=? AND u.status='ACTIVE'
                AND (m.owner_id=? OR EXISTS(
                    SELECT 1 FROM games g JOIN game_releases r ON r.id=g.current_release_id
                    WHERE g.id=m.game_id AND r.state='PUBLISHED'
                    AND (r.presentation->>'coverId'=? OR jsonb_exists(r.presentation->'screenshotIds',?)))
                    OR (EXISTS(SELECT 1 FROM users reviewer JOIN user_roles role ON role.user_id=reviewer.id
                        WHERE reviewer.id=? AND reviewer.status='ACTIVE' AND reviewer.email_verified_at IS NOT NULL AND role.role IN ('MODERATOR','ADMIN'))
                        AND EXISTS(SELECT 1 FROM game_releases r WHERE r.game_id=m.game_id AND r.state='AWAITING_REVIEW'
                            AND (r.presentation->>'coverId'=? OR jsonb_exists(r.presentation->'screenshotIds',?)))))
                """,(r,n)->new Image(r.getObject("id",UUID.class),r.getString("content_type"),r.getBytes("content")),
                id,actor==null?null:actor.id(),id.toString(),id.toString(),actor==null?null:actor.id(),id.toString(),id.toString());
        return images.stream().findFirst().orElseThrow(()->new ApiException(404,"IMAGE_NOT_FOUND"));
    }
}
