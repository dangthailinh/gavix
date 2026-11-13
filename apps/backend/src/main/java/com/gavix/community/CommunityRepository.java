package com.gavix.community;

import com.gavix.shared.ApiException;
import java.sql.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import static com.gavix.community.CommunityDtos.*;

@Repository
class CommunityRepository {
    final JdbcTemplate db;
    CommunityRepository(JdbcTemplate db) { this.db=db; }
    static int offset(int page) { if(page<0||page>1000) throw new ApiException(422,"INVALID_PAGE"); return page*20; }
    static <T> Page<T> page(List<T> rows,int page) { return new Page<>(rows.stream().limit(20).toList(),page,rows.size()>20); }
    Entry entry(ResultSet r,int n) throws SQLException {
        return new Entry(r.getObject("id",UUID.class),r.getObject("game_id",UUID.class),
                new Author(r.getObject("author_id",UUID.class),r.getString("handle"),r.getString("display_name")),
                r.getObject("rating")==null?null:((Number)r.getObject("rating")).intValue(),r.getString("body"),r.getTimestamp("created_at").toInstant());
    }
    String table(String kind) {
        return switch(kind) { case "review" -> "game_reviews"; case "comment" -> "game_comments"; default -> throw new ApiException(422,"INVALID_CONTENT_KIND"); };
    }
    Page<Entry> entries(UUID game,String kind,int page) {
        String rating=kind.equals("review")?"e.rating::integer":"NULL::integer AS rating";
        return page(db.query("SELECT e.*,u.handle,u.display_name,"+rating+" FROM "+table(kind)+
                " e JOIN users u ON u.id=e.author_id WHERE e.game_id=? AND NOT e.hidden AND u.status='ACTIVE' ORDER BY e.created_at DESC,e.id LIMIT 21 OFFSET ?",
                this::entry,game,offset(page)),page);
    }
    Entry mine(UUID game,UUID actor) {
        return db.query("SELECT e.*,e.rating::integer,u.handle,u.display_name FROM game_reviews e JOIN users u ON u.id=e.author_id WHERE e.game_id=? AND e.author_id=? AND NOT e.hidden",this::entry,game,actor).stream().findFirst().orElse(null);
    }
    boolean exists(String sql,Object... args) { return Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS("+sql+")",Boolean.class,args)); }
    Summary summary(UUID game) {
        return db.queryForObject("SELECT count(*) AS n,coalesce(avg(rating),0) AS average FROM game_reviews e JOIN users u ON u.id=e.author_id WHERE game_id=? AND NOT hidden AND u.status='ACTIVE'",(r,n)->new Summary(r.getLong("n"),r.getDouble("average")),game);
    }
    Page<LibraryItem> library(UUID actor,int page) {
        return page(db.query("""
            SELECT l.game_id,coalesce(r.title,l.title) AS title,coalesce(r.platform,l.platform) AS platform,
              r.id IS NOT NULL AS available,l.saved_at FROM game_library l JOIN games g ON g.id=l.game_id
              JOIN users u ON u.id=g.owner_id LEFT JOIN game_releases r ON r.id=g.current_release_id
              AND r.state='PUBLISHED' AND u.status='ACTIVE'
            WHERE l.user_id=? ORDER BY l.saved_at DESC,l.game_id LIMIT 21 OFFSET ?
            """,(r,n)->new LibraryItem(r.getObject("game_id",UUID.class),r.getString("title"),r.getString("platform"),r.getBoolean("available"),r.getTimestamp("saved_at").toInstant()),actor,offset(page)),page);
    }
    Page<Report> reports(int page) {
        return page(db.query("""
            SELECT p.*,coalesce(r.body,c.body,'') AS body,coalesce(r.hidden,c.hidden,true) AS hidden
            FROM community_reports p LEFT JOIN game_reviews r ON p.kind='review' AND r.id=p.target_id
            LEFT JOIN game_comments c ON p.kind='comment' AND c.id=p.target_id
            WHERE p.resolved_at IS NULL ORDER BY p.created_at,p.id LIMIT 21 OFFSET ?
            """,(r,n)->new Report(r.getObject("id",UUID.class),r.getString("kind"),r.getObject("target_id",UUID.class),r.getString("reason"),r.getString("body"),r.getBoolean("hidden"),r.getTimestamp("created_at").toInstant()),offset(page)),page);
    }
}
