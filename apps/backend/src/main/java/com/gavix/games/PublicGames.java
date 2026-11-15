package com.gavix.games;

import com.gavix.shared.ApiException;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/** Read-only boundary: private drafts and private identity fields never leave this module. */
@Service
public class PublicGames {
    public record Creator(UUID id, String handle, String displayName, String bio) {}
    public record Detail(GameDtos.Release release, Creator creator, String playUrl) {}
    private final ReleaseRepository releases;
    private final JdbcTemplate db;
    private final Html5Properties html;
    private final com.gavix.profiles.PublicProfiles profiles;
    PublicGames(ReleaseRepository releases, JdbcTemplate db, Html5Properties html,com.gavix.profiles.PublicProfiles profiles) {
        this.releases=releases; this.db=db; this.html=html;this.profiles=profiles;
    }
    public Detail get(UUID game) {
        return get(game,null);
    }
    public Detail get(UUID game,UUID viewer) {
        var row=releases.current(game);
        return new Detail(row.view(), creator(row.owner(),viewer), html.enabled() && row.view().platform().equals("HTML5")
                ? html.origin()+"/"+row.view().id()+"/"+entry(row.view()) : null);
    }
    static String entry(GameDtos.Release release) {
        return (release.entryPoint()==null?"index.html":release.entryPoint()).replace(" ","%20");
    }
    public Creator creator(UUID id) {
        return creator(id,null);
    }
    public Creator creator(UUID id,UUID viewer) {
        var creator=db.query("""
            SELECT id,handle,display_name,bio FROM users u WHERE id=? AND status='ACTIVE'
            AND EXISTS(SELECT 1 FROM games g JOIN game_releases r ON r.id=g.current_release_id
                WHERE g.owner_id=u.id AND r.state='PUBLISHED')
            """, (r,n)->new Creator(r.getObject("id",UUID.class),r.getString("handle"),r.getString("display_name"),r.getString("bio")),id)
            .stream().findFirst().orElseThrow(()->new ApiException(404,"CREATOR_NOT_FOUND"));
        var safe=profiles.project(creator.id(),viewer);
        return new Creator(creator.id(),safe.identity().handle(),safe.identity().displayName(),safe.bio());
    }
    public boolean playable(UUID release) {
        return html.enabled() && Boolean.TRUE.equals(db.queryForObject("""
            SELECT EXISTS(SELECT 1 FROM game_releases r JOIN games g ON g.current_release_id=r.id
            JOIN users u ON u.id=r.owner_id WHERE r.id=? AND r.state='PUBLISHED' AND r.platform='HTML5'
            AND r.html_ready AND u.status='ACTIVE')
            """,Boolean.class,release));
    }
}
