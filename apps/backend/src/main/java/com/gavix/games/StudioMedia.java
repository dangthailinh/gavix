package com.gavix.games;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.awt.image.BufferedImage;
import java.io.*;
import java.util.*;
import javax.imageio.ImageIO;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class StudioMedia {
    static final int LIMIT = 2 * 1024 * 1024;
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
        if (source.length==0 || source.length>LIMIT) throw new ApiException(422,"IMAGE_TOO_LARGE");
        byte[] normalized;
        String mime;
        // Decode bounded raster images and re-encode to remove metadata and appended payloads.
        try (var input=ImageIO.createImageInputStream(new ByteArrayInputStream(source))) {
            var readers=ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw new ApiException(422,"IMAGE_FORMAT_UNSUPPORTED");
            var reader=readers.next();
            try {
                reader.setInput(input);
                String format=reader.getFormatName().toLowerCase(Locale.ROOT);
                if (!Set.of("png","jpeg","jpg").contains(format)) throw new ApiException(422,"IMAGE_FORMAT_UNSUPPORTED");
                int width=reader.getWidth(0),height=reader.getHeight(0);
                if (width<1 || height<1 || width>4096 || height>4096 || (long)width*height>8_000_000)
                    throw new ApiException(422,"IMAGE_DIMENSIONS_LIMIT");
                BufferedImage decoded=reader.read(0);
                var output=new ByteArrayOutputStream();
                String target=format.equals("png")?"png":"jpeg";
                if (!ImageIO.write(decoded,target,output)) throw new ApiException(422,"IMAGE_FORMAT_UNSUPPORTED");
                normalized=output.toByteArray(); mime="image/"+target;
                if (normalized.length>LIMIT) throw new ApiException(422,"IMAGE_TOO_LARGE");
            } finally { reader.dispose(); }
        } catch (IOException | IllegalArgumentException ex) { throw new ApiException(422,"IMAGE_FORMAT_UNSUPPORTED"); }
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
