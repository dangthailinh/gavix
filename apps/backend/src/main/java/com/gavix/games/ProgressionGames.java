package com.gavix.games;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/** Public game-module boundary for progression. No private release/storage metadata escapes. */
@Service
public class ProgressionGames {
    public record Game(UUID id,UUID releaseId,String platform,boolean playable) {}
    private final JdbcTemplate db;
    private final PublicGames games;
    public ProgressionGames(JdbcTemplate db,PublicGames games) {this.db=db;this.games=games;}
    public Game published(UUID id) {
        var rows=db.query("""
            SELECT g.id,r.id AS release_id,r.platform FROM games g JOIN game_releases r ON r.id=g.current_release_id
            JOIN users u ON u.id=g.owner_id WHERE g.id=? AND r.state='PUBLISHED' AND u.status='ACTIVE'
            """,(r,n)->new Game(r.getObject("id",UUID.class),r.getObject("release_id",UUID.class),r.getString("platform"),false),id);
        if(rows.isEmpty()) throw new ApiException(404,"GAME_NOT_FOUND");
        var g=rows.getFirst();return new Game(g.id(),g.releaseId(),g.platform(),games.playable(g.releaseId()));
    }
    public void creator(AccountPrincipal actor,UUID id) {
        if(!Boolean.TRUE.equals(db.queryForObject("""
            SELECT EXISTS(SELECT 1 FROM games g JOIN users u ON u.id=g.owner_id
            WHERE g.id=? AND g.owner_id=? AND u.status='ACTIVE' AND u.email_verified_at IS NOT NULL
              AND EXISTS(SELECT 1 FROM user_roles WHERE user_id=u.id AND role IN ('CREATOR','ADMIN')))
            """,Boolean.class,id,actor.id()))) throw new ApiException(403,"GAME_OWNER_REQUIRED");
        serverOwner(id);
    }
    public Game webPublished(UUID id) {
        var game=published(id);
        if(!game.platform().equals("HTML5")) throw new ApiException(403,"PROGRESSION_WEB_ONLY");
        return game;
    }
    public void webCreator(AccountPrincipal actor,UUID id) {
        creator(actor,id);
        if(!Boolean.TRUE.equals(db.queryForObject("""
            SELECT coalesce(d.platform,r.platform,'')='HTML5'
            FROM games g LEFT JOIN game_drafts d ON d.game_id=g.id
            LEFT JOIN LATERAL (SELECT platform FROM game_releases x WHERE x.game_id=g.id
                ORDER BY x.created_at DESC,x.id DESC LIMIT 1) r ON true WHERE g.id=?
            """,Boolean.class,id))) throw new ApiException(403,"PROGRESSION_WEB_ONLY");
    }
    public void serverOwner(UUID id) {
        if(!Boolean.TRUE.equals(db.queryForObject("""
            SELECT EXISTS(SELECT 1 FROM games g JOIN users u ON u.id=g.owner_id
            WHERE g.id=? AND u.status='ACTIVE' AND u.email_verified_at IS NOT NULL
            AND EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role IN ('CREATOR','ADMIN'))
            AND NOT EXISTS(SELECT 1 FROM profile_settings s WHERE s.user_id=u.id AND s.moderated_at IS NOT NULL))
            """,Boolean.class,id))) throw new ApiException(403,"GAME_SERVER_OWNER_UNAVAILABLE");
    }
}
