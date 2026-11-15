package com.gavix.progression;

import java.sql.*;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import static com.gavix.progression.ProgressionDtos.*;

@Repository
class CatalogRepository {
    private final JdbcTemplate db;
    CatalogRepository(JdbcTemplate db) {this.db=db;}
    record Row(UUID game,long version,Instant published,boolean enabled,UUID keyId,Instant keyCreated) {}
    record AchievementRow(UUID id,Definition definition) {}
    static Instant instant(ResultSet r,String field) throws SQLException {var value=r.getTimestamp(field);return value==null?null:value.toInstant();}
    private Row map(ResultSet r,int n) throws SQLException {return new Row(r.getObject("game_id",UUID.class),r.getLong("version"),instant(r,"published_at"),r.getBoolean("enabled"),r.getObject("key_id",UUID.class),instant(r,"key_created_at"));}
    void ensure(UUID game) {db.update("INSERT INTO progression_catalogs(game_id) VALUES (?) ON CONFLICT DO NOTHING",game);}
    Optional<Row> find(UUID game) {return db.query("SELECT * FROM progression_catalogs WHERE game_id=?",this::map,game).stream().findFirst();}
    Row lock(UUID game) {return db.query("SELECT * FROM progression_catalogs WHERE game_id=? FOR UPDATE",this::map,game).getFirst();}
    Optional<Row> shared(UUID game) {return db.query("SELECT * FROM progression_catalogs WHERE game_id=? FOR SHARE",this::map,game).stream().findFirst();}
    Optional<Row> server(String hash) {return db.query("SELECT * FROM progression_catalogs WHERE key_hash=? FOR SHARE",this::map,hash).stream().findFirst();}
    List<AchievementRow> definitions(UUID game) {
        return db.query("SELECT * FROM game_achievements WHERE game_id=? ORDER BY position",(r,n)->new AchievementRow(r.getObject("id",UUID.class),
            new Definition(r.getString("achievement_key"),r.getString("title"),r.getString("description"),r.getInt("xp"),r.getLong("target"),Rule.valueOf(r.getString("rule")),r.getBoolean("hidden"))),game);
    }
    void replace(UUID game,List<Definition> entries) {
        db.update("DELETE FROM game_achievements WHERE game_id=?",game);
        int position=0;
        for(var d:entries) db.update("""
            INSERT INTO game_achievements(id,game_id,achievement_key,title,description,xp,target,rule,hidden,position)
            VALUES (?,?,?,?,?,?,?,?,?,?)
            """,UUID.randomUUID(),game,d.key(),d.title().strip(),d.description().strip(),d.xp(),d.target(),d.rule().name(),d.hidden(),position++);
        db.update("UPDATE progression_catalogs SET version=version+1 WHERE game_id=?",game);
    }
    void publish(UUID game,Instant now) {db.update("UPDATE progression_catalogs SET published_at=?,version=version+1 WHERE game_id=?",Timestamp.from(now),game);}
    void enabled(UUID game,boolean enabled) {db.update("UPDATE progression_catalogs SET enabled=?,version=version+1 WHERE game_id=?",enabled,game);}
    void key(UUID game,UUID id,String hash,Instant now) {db.update("UPDATE progression_catalogs SET key_id=?,key_hash=?,key_created_at=?,version=version+1 WHERE game_id=?",id,hash,now==null?null:Timestamp.from(now),game);}
}
