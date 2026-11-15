package com.gavix.community;

import com.gavix.shared.ApiException;
import java.sql.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import static com.gavix.community.CommunityDtos.*;

@Repository
class CommunityRepository {
    private final JdbcTemplate db;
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
    void save(UUID actor,UUID game,String title,String platform) {
        db.update("INSERT INTO game_library(user_id,game_id,title,platform) VALUES (?,?,?,?) ON CONFLICT(user_id,game_id) DO NOTHING",actor,game,title,platform);
    }
    void unsave(UUID actor,UUID game) {db.update("DELETE FROM game_library WHERE user_id=? AND game_id=?",actor,game);}
    State state(UUID actor,UUID game,UUID creator) {
        return new State(exists("SELECT 1 FROM game_library WHERE user_id=? AND game_id=?",actor,game),
                exists("SELECT 1 FROM developer_follows WHERE user_id=? AND developer_id=?",actor,creator),mine(game,actor));
    }
    boolean review(UUID actor,UUID game,ReviewInput input) {
        return db.update("""
            INSERT INTO game_reviews(id,game_id,author_id,rating,body) VALUES (?,?,?,?,?)
            ON CONFLICT(game_id,author_id) DO UPDATE SET rating=excluded.rating,body=excluded.body,updated_at=now()
            WHERE NOT game_reviews.hidden
            """,UUID.randomUUID(),game,actor,input.rating(),input.body().strip())>0;
    }
    void comment(UUID actor,UUID game,String body) {
        db.update("INSERT INTO game_comments(id,game_id,author_id,body) VALUES (?,?,?,?)",UUID.randomUUID(),game,actor,body.strip());
    }
    boolean remove(UUID actor,String kind,UUID id) {return db.update("UPDATE "+table(kind)+" SET hidden=true WHERE id=? AND author_id=?",id,actor)>0;}
    void follow(UUID actor,UUID creator) {db.update("INSERT INTO developer_follows(user_id,developer_id) VALUES (?,?) ON CONFLICT DO NOTHING",actor,creator);}
    void unfollow(UUID actor,UUID creator) {db.update("DELETE FROM developer_follows WHERE user_id=? AND developer_id=?",actor,creator);}
    Page<Follow> following(UUID actor,int page) {
        return page(db.query("""
            SELECT u.id,u.handle,u.display_name,u.bio,f.created_at FROM developer_follows f JOIN users u ON u.id=f.developer_id
            WHERE f.user_id=? AND u.status='ACTIVE'
            AND NOT EXISTS(SELECT 1 FROM profile_settings s WHERE s.user_id=u.id AND s.moderated_at IS NOT NULL)
            ORDER BY f.created_at DESC,u.id LIMIT 21 OFFSET ?
            """,(r,n)->new Follow(new com.gavix.games.PublicGames.Creator(r.getObject("id",UUID.class),r.getString("handle"),r.getString("display_name"),r.getString("bio")),r.getTimestamp("created_at").toInstant()),actor,offset(page)),page);
    }
    UUID reportedGame(String kind,UUID target) {
        return db.query("SELECT game_id FROM "+table(kind)+" WHERE id=? AND NOT hidden",(r,n)->r.getObject(1,UUID.class),target)
                .stream().findFirst().orElseThrow(()->new ApiException(404,"CONTENT_NOT_FOUND"));
    }
    void report(UUID actor,ReportInput input) {
        db.update("INSERT INTO community_reports(id,reporter_id,kind,target_id,reason) VALUES (?,?,?,?,?) ON CONFLICT DO NOTHING",UUID.randomUUID(),actor,input.kind(),input.targetId(),input.reason().strip());
    }
    void resolve(UUID actor,UUID id,boolean hide) {
        var reports=db.query("SELECT kind,target_id FROM community_reports WHERE id=? AND resolved_at IS NULL FOR UPDATE",(r,n)->new Object[]{r.getString(1),r.getObject(2,UUID.class)},id);
        if(reports.isEmpty()) throw new ApiException(404,"REPORT_NOT_FOUND");
        var report=reports.getFirst();
        if(hide) db.update("UPDATE "+table((String)report[0])+" SET hidden=true WHERE id=?",report[1]);
        db.update("UPDATE community_reports SET resolved_at=now(),resolved_by=? WHERE kind=? AND target_id=? AND resolved_at IS NULL",actor,report[0],report[1]);
    }
}
