package com.gavix.progression;

import java.sql.*;
import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.*;
import org.springframework.stereotype.Repository;
import static com.gavix.progression.ProgressionDtos.*;

@Repository
class ProgressionQueries {
    private static final String PUBLISHED=" JOIN games g ON g.id=s.game_id JOIN game_releases r ON r.id=g.current_release_id AND r.state='PUBLISHED' AND r.platform='HTML5' JOIN users owner ON owner.id=g.owner_id AND owner.status='ACTIVE' ";
    private final JdbcTemplate db;
    private final NamedParameterJdbcTemplate named;
    ProgressionQueries(JdbcTemplate db) {this.db=db;this.named=new NamedParameterJdbcTemplate(db);}
    private MapSqlParameterSource params(UUID user,Instant now) {return new MapSqlParameterSource("user",user).addValue("day",java.sql.Date.valueOf(now.atOffset(ZoneOffset.UTC).toLocalDate().minusDays(13)));}
    private static String cover(String id) {return id==null?null:"/api/v1/game-media/"+id;}
    private static final String METRICS="""
        SELECT s.game_id,r.title,r.platform,r.presentation->>'coverId' AS cover,s.updated_at,s.played_ms,s.last_played_at,
        coalesce((SELECT sum(d.played_ms) FROM game_play_days d WHERE d.user_id=s.user_id AND d.game_id=s.game_id AND d.day>=:day),0) AS recent_ms,
        (SELECT count(*) FROM game_achievements a JOIN progression_catalogs c ON c.game_id=a.game_id AND c.published_at IS NOT NULL WHERE a.game_id=s.game_id) AS total,
        (SELECT count(*) FROM game_player_achievements p JOIN game_achievements a ON a.id=p.achievement_id WHERE p.user_id=s.user_id AND a.game_id=s.game_id AND p.unlocked_at IS NOT NULL) AS unlocked,
        coalesce((SELECT sum(a.xp) FROM game_player_achievements p JOIN game_achievements a ON a.id=p.achievement_id WHERE p.user_id=s.user_id AND a.game_id=s.game_id AND p.unlocked_at IS NOT NULL),0) AS xp,
        coalesce((SELECT sum(a.xp) FROM game_achievements a JOIN progression_catalogs c ON c.game_id=a.game_id AND c.published_at IS NOT NULL WHERE a.game_id=s.game_id),0) AS total_xp
        FROM game_player_stats s
        """;
    record Totals(long xp,long unlocked,long badges,long played,long recent,Instant last) {}
    Totals totals(UUID user,Instant now) {
        return named.query("""
            WITH metrics AS (
            """+METRICS+PUBLISHED+" WHERE s.user_id=:user) SELECT coalesce(sum(xp),0) AS xp,coalesce(sum(unlocked),0) AS unlocked,coalesce(sum(played_ms),0)/1000 AS played,coalesce(sum(recent_ms),0)/1000 AS recent,max(last_played_at) AS last,"
            +" (SELECT count(*) FROM game_completion_badges b WHERE b.user_id=:user AND b.game_id IN (SELECT game_id FROM metrics)) AS badges FROM metrics",params(user,now),
            (r,n)->new Totals(r.getLong("xp")+r.getLong("badges")*250,r.getLong("unlocked"),r.getLong("badges"),r.getLong("played"),r.getLong("recent"),CatalogRepository.instant(r,"last"))).getFirst();
    }
    Page<GameProgress> games(UUID user,boolean progression,boolean playtime,ProgressionCursor cursor,Instant now) {
        var p=params(user,now).addValue("limit",cursor.limit()+1);
        String where=" WHERE s.user_id=:user";
        // Filter before pagination: a private playtime-only row must not disclose that the game was played.
        if(!playtime) where+=" AND s.achievement_updated_at IS NOT NULL";
        String order=playtime?"s.updated_at":"s.achievement_updated_at";
        if(cursor.at()!=null) {where+=" AND ("+order+",s.game_id)<(:at,:id)";p.addValue("at",Timestamp.from(cursor.at())).addValue("id",cursor.id());}
        String metrics=playtime?METRICS:METRICS.replace("s.updated_at,", "s.achievement_updated_at AS updated_at,");
        var rows=named.query(metrics+PUBLISHED+where+" ORDER BY "+order+" DESC,s.game_id DESC LIMIT :limit",p,(r,n)->new GameProgress(
            r.getObject("game_id",UUID.class),r.getString("title"),r.getString("platform"),cover(r.getString("cover")),progression?r.getInt("total"):null,
            progression?r.getInt("unlocked"):null,progression?r.getInt("xp"):null,progression?r.getInt("total_xp"):null,
            playtime?r.getLong("played_ms")/1000:null,playtime?r.getLong("recent_ms")/1000:null,playtime?CatalogRepository.instant(r,"last_played_at"):null,CatalogRepository.instant(r,"updated_at")));
        var last=rows.size()>cursor.limit()?rows.get(cursor.limit()-1):null;
        return new Page<>(rows.stream().limit(cursor.limit()).toList(),last==null?null:cursor.encode(last.updatedAt(),last.gameId()));
    }
    List<Achievement> achievements(UUID user,UUID game) {
        return db.query("""
            SELECT a.*,p.value,p.unlocked_at FROM game_achievements a JOIN progression_catalogs c ON c.game_id=a.game_id AND c.published_at IS NOT NULL
            LEFT JOIN game_player_achievements p ON p.achievement_id=a.id AND p.user_id=? WHERE a.game_id=? ORDER BY a.position
            """,(r,n)->{
                Instant unlocked=CatalogRepository.instant(r,"unlocked_at");boolean hidden=r.getBoolean("hidden") && unlocked==null;int xp=r.getInt("xp");
                return new Achievement(r.getObject("id",UUID.class),hidden?null:r.getString("achievement_key"),hidden?null:r.getString("title"),hidden?null:r.getString("description"),xp,xp<50?"BRONZE":xp<100?"SILVER":"GOLD",hidden?null:r.getLong("target"),hidden?null:r.getLong("value"),hidden,unlocked!=null,unlocked);
            },user,game);
    }
    private Badge badge(ResultSet r,int n) throws SQLException {return new Badge(r.getObject("id",UUID.class),r.getObject("game_id",UUID.class),r.getString("title"),cover(r.getString("cover")),"COMPLETION",250,CatalogRepository.instant(r,"earned_at"));}
    private static final String BADGES="SELECT s.*,r.title,r.presentation->>'coverId' AS cover FROM game_completion_badges s"+PUBLISHED;
    Page<Badge> badges(UUID user,ProgressionCursor cursor) {
        var p=new MapSqlParameterSource("user",user).addValue("limit",cursor.limit()+1);String where=" WHERE s.user_id=:user";
        if(cursor.at()!=null){where+=" AND (s.earned_at,s.id)<(:at,:id)";p.addValue("at",Timestamp.from(cursor.at())).addValue("id",cursor.id());}
        var rows=named.query(BADGES+where+" ORDER BY s.earned_at DESC,s.id DESC LIMIT :limit",p,this::badge);
        var last=rows.size()>cursor.limit()?rows.get(cursor.limit()-1):null;
        return new Page<>(rows.stream().limit(cursor.limit()).toList(),last==null?null:cursor.encode(last.earnedAt(),last.id()));
    }
    Badge featured(UUID user) {return db.query(BADGES+" JOIN profile_settings settings ON settings.featured_badge_id=s.id AND settings.user_id=s.user_id WHERE s.user_id=?",this::badge,user).stream().findFirst().orElse(null);}
    boolean earned(UUID user,UUID badge) {return !db.query(BADGES+" WHERE s.user_id=? AND s.id=?",this::badge,user,badge).isEmpty();}
    long feature(UUID user,UUID badge) {
        db.update("INSERT INTO profile_settings(user_id) VALUES (?) ON CONFLICT DO NOTHING",user);
        db.update("UPDATE profile_settings SET featured_badge_id=? WHERE user_id=?",badge,user);
        return db.queryForObject("UPDATE users SET lock_version=lock_version+1,updated_at=now() WHERE id=? RETURNING lock_version",Long.class,user);
    }
}
