package com.gavix.games;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.sql.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
class StudioEvents {
    private final JdbcTemplate db;
    private final ReleaseRepository releases;
    StudioEvents(JdbcTemplate db,ReleaseRepository releases) {this.db=db;this.releases=releases;}
    private StudioDtos.Event map(ResultSet r,int n) throws SQLException {
        return new StudioDtos.Event(r.getString("id"),r.getObject("release_id",UUID.class),r.getObject("game_id",UUID.class),
                r.getString("title"),r.getString("version_label"),r.getString("state"),r.getString("reason"),
                r.getTimestamp("created_at").toInstant(),r.getTimestamp("read_at")!=null);
    }
    StudioDtos.Events list(AccountPrincipal actor,long before) {
        if(before<0) throw new ApiException(422,"INVALID_CURSOR");
        var items=db.query("""
            SELECT e.*,r.game_id,r.title,r.version_label FROM release_events e JOIN game_releases r ON r.id=e.release_id
            WHERE e.owner_id=? AND (?=0 OR e.id<?) ORDER BY e.id DESC LIMIT 51
            """,this::map,actor.id(),before,before);
        Long unread=db.queryForObject("SELECT count(*) FROM release_events WHERE owner_id=? AND read_at IS NULL",Long.class,actor.id());
        return new StudioDtos.Events(items.stream().limit(50).toList(),unread==null?0:unread,items.size()>50);
    }
    List<StudioDtos.Event> timeline(AccountPrincipal actor,UUID release) {
        releases.owned(release,actor.id());
        return db.query("""
            SELECT e.*,r.game_id,r.title,r.version_label FROM release_events e JOIN game_releases r ON r.id=e.release_id
            WHERE e.release_id=? AND e.owner_id=? ORDER BY e.id DESC LIMIT 50
            """,this::map,release,actor.id());
    }
    void read(AccountPrincipal actor,String through) {
        long id;
        try { id=Long.parseLong(through); } catch(NumberFormatException ex) {throw new ApiException(422,"INVALID_CURSOR");}
        if(id<0) throw new ApiException(422,"INVALID_CURSOR");
        db.update("UPDATE release_events SET read_at=now() WHERE owner_id=? AND id<=? AND read_at IS NULL",actor.id(),id);
    }
}
