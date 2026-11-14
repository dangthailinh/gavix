package com.gavix.games;

import com.gavix.identity.application.CreatorAccess;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class StudioPreview {
    private final JdbcTemplate db;
    private final ReleaseRepository releases;
    private final Html5Properties html;
    private final CreatorAccess access;
    private final SecureRandom random=new SecureRandom();
    StudioPreview(JdbcTemplate db,ReleaseRepository releases,Html5Properties html,CreatorAccess access) {
        this.db=db;this.releases=releases;this.html=html;this.access=access;
    }
    @Transactional
    public StudioDtos.Preview create(AccountPrincipal actor,UUID id) {
        var row=releases.get(id);
        if(row.owner().equals(actor.id())) access.requireCreator(actor);
        else if(!Boolean.TRUE.equals(db.queryForObject("""
                SELECT EXISTS(SELECT 1 FROM users u JOIN user_roles x ON x.user_id=u.id
                WHERE u.id=? AND u.status='ACTIVE' AND u.email_verified_at IS NOT NULL AND x.role IN ('MODERATOR','ADMIN'))
                """,Boolean.class,actor.id()))) throw new ApiException(404,"RELEASE_NOT_FOUND");
        if(!html.enabled() || !row.view().htmlReady() || !row.view().platform().equals("HTML5")
                || !Set.of("AWAITING_REVIEW","PUBLISHING","PUBLISHED").contains(row.view().state()))
            throw new ApiException(409,"PREVIEW_NOT_READY");
        db.update("DELETE FROM game_preview_grants WHERE expires_at<now()");
        // One current preview per viewer/release; reopening rotates the capability.
        db.update("DELETE FROM game_preview_grants WHERE release_id=? AND owner_id=?",id,actor.id());
        byte[] bytes=new byte[32];random.nextBytes(bytes);
        String token=Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        Instant expires=Instant.now().plusSeconds(900);
        db.update("INSERT INTO game_preview_grants(token_hash,release_id,owner_id,expires_at) VALUES (?,?,?,?)",
                hash(token),id,actor.id(),java.sql.Timestamp.from(expires));
        return new StudioDtos.Preview(html.origin()+"/preview/"+token+"/"+id+"/"+PublicGames.entry(row.view()),expires);
    }
    boolean allowed(UUID release,String token) {
        if(!html.enabled() || token==null || !token.matches("[A-Za-z0-9_-]{43}")) return false;
        return Boolean.TRUE.equals(db.queryForObject("""
            SELECT EXISTS(SELECT 1 FROM game_preview_grants p
            JOIN game_releases r ON r.id=p.release_id JOIN users owner ON owner.id=r.owner_id
            JOIN users viewer ON viewer.id=p.owner_id
            WHERE p.token_hash=? AND p.release_id=? AND p.expires_at>now()
            AND r.platform='HTML5' AND r.html_ready AND r.state IN ('AWAITING_REVIEW','PUBLISHING','PUBLISHED')
            AND owner.status='ACTIVE' AND viewer.status='ACTIVE' AND viewer.email_verified_at IS NOT NULL
            AND EXISTS(SELECT 1 FROM user_roles role WHERE role.user_id=viewer.id
                AND ((viewer.id=r.owner_id AND role.role IN ('CREATOR','ADMIN')) OR role.role IN ('MODERATOR','ADMIN'))))
            """,Boolean.class,hash(token),release));
    }
    private static String hash(String token) {
        try {return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.US_ASCII)));}
        catch(NoSuchAlgorithmException ex) {throw new IllegalStateException(ex);}
    }
}
