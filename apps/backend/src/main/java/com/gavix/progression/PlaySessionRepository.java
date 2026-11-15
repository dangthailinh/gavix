package com.gavix.progression;

import com.gavix.shared.ApiException;
import java.sql.*;
import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import static com.gavix.progression.ProgressionDtos.*;

@Repository
class PlaySessionRepository {
    private final JdbcTemplate db;
    PlaySessionRepository(JdbcTemplate db) {this.db=db;}
    record Player(long authVersion,boolean verified,boolean moderated) {}
    record Grant(UUID user,UUID game,long authVersion,Instant expires,Instant consumed) {}
    record Row(UUID id,UUID user,UUID game,UUID release,UUID request,String channel,long authVersion,String webHash,String webReference,
            UUID key,long sequence,Instant started,Instant last,Instant expires,Instant ended,boolean paused,long playedMs) {
        Session view() {return new Session(id,game,channel,sequence,playedMs/1000,started,expires,paused,ended!=null);}
    }
    Player lockPlayer(UUID user) {
        var rows=db.query("""
            SELECT u.auth_version,u.email_verified_at IS NOT NULL AS verified,
                EXISTS(SELECT 1 FROM profile_settings s WHERE s.user_id=u.id AND s.moderated_at IS NOT NULL) AS moderated
            FROM users u WHERE u.id=? AND u.status='ACTIVE' FOR UPDATE
            """,(r,n)->new Player(r.getLong("auth_version"),r.getBoolean("verified"),r.getBoolean("moderated")),user);
        if(rows.isEmpty()) throw new ApiException(401,"AUTHENTICATION_REQUIRED");
        return rows.getFirst();
    }
    void grant(String hash,UUID user,UUID game,long version,Instant expires) {
        db.update("DELETE FROM game_play_grants WHERE user_id=? AND (consumed_at IS NOT NULL OR expires_at<?)",user,Timestamp.from(expires.minusSeconds(300)));
        db.update("INSERT INTO game_play_grants(code_hash,user_id,game_id,auth_version,expires_at) VALUES (?,?,?,?,?)",hash,user,game,version,Timestamp.from(expires));
    }
    Optional<Grant> grant(String hash) {return db.query("SELECT * FROM game_play_grants WHERE code_hash=?",(r,n)->new Grant(r.getObject("user_id",UUID.class),r.getObject("game_id",UUID.class),r.getLong("auth_version"),CatalogRepository.instant(r,"expires_at"),CatalogRepository.instant(r,"consumed_at")),hash).stream().findFirst();}
    boolean consume(String hash,Instant now) {return db.update("UPDATE game_play_grants SET consumed_at=? WHERE code_hash=? AND consumed_at IS NULL AND expires_at>?",Timestamp.from(now),hash,Timestamp.from(now))==1;}
    private Row map(ResultSet r,int n) throws SQLException {
        return new Row(r.getObject("id",UUID.class),r.getObject("user_id",UUID.class),r.getObject("game_id",UUID.class),r.getObject("release_id",UUID.class),r.getObject("client_request_id",UUID.class),r.getString("channel"),r.getLong("auth_version"),r.getString("web_session_hash"),r.getString("web_session_ref"),r.getObject("key_id",UUID.class),r.getLong("sequence"),CatalogRepository.instant(r,"started_at"),CatalogRepository.instant(r,"last_seen_at"),CatalogRepository.instant(r,"expires_at"),CatalogRepository.instant(r,"ended_at"),r.getBoolean("paused"),r.getLong("played_ms"));
    }
    Optional<Row> byRequest(UUID user,UUID request) {return db.query("SELECT * FROM game_play_sessions WHERE user_id=? AND client_request_id=?",this::map,user,request).stream().findFirst();}
    Row get(UUID id) {return db.query("SELECT * FROM game_play_sessions WHERE id=?",this::map,id).stream().findFirst().orElseThrow(()->new ApiException(404,"PLAY_SESSION_NOT_FOUND"));}
    Row token(String token) {return db.query("SELECT * FROM game_play_sessions WHERE token_hash=?",this::map,ProgressionSecrets.hash(token)).stream().findFirst().orElseThrow(()->new ApiException(401,"INVALID_PLAY_SESSION_TOKEN"));}
    List<Row> active(UUID user,Instant now) {return db.query("SELECT * FROM game_play_sessions WHERE user_id=? AND ended_at IS NULL AND expires_at>? AND last_seen_at>?",this::map,user,Timestamp.from(now),Timestamp.from(now.minusSeconds(90)));}
    void expire(UUID user,Instant now) {db.update("UPDATE game_play_sessions SET ended_at=? WHERE user_id=? AND ended_at IS NULL AND (expires_at<=? OR last_seen_at<=?)",Timestamp.from(now),user,Timestamp.from(now),Timestamp.from(now.minusSeconds(90)));}
    Row create(UUID user,UUID game,UUID release,UUID request,long version,String webHash,String webReference,UUID key,String token,Instant now) {
        expire(user,now);
        if(!active(user,now).isEmpty()) throw new ApiException(409,"PLAY_SESSION_ALREADY_ACTIVE");
        UUID id=UUID.randomUUID();
        db.update("""
            INSERT INTO game_play_sessions(id,user_id,game_id,release_id,client_request_id,channel,auth_version,web_session_hash,web_session_ref,key_id,token_hash,started_at,last_seen_at,expires_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """,id,user,game,release,request,key==null?"WEB":"SERVER",version,webHash,webReference,key,token==null?null:ProgressionSecrets.hash(token),Timestamp.from(now),Timestamp.from(now),Timestamp.from(now.plusSeconds(14400)));
        touch(user,game,now);return get(id);
    }
    void touch(UUID user,UUID game,Instant now) {db.update("INSERT INTO game_player_stats(user_id,game_id,updated_at) VALUES (?,?,?) ON CONFLICT(user_id,game_id) DO UPDATE SET updated_at=excluded.updated_at",user,game,Timestamp.from(now));}
    void heartbeat(Row row,long sequence,boolean paused,long elapsed,Instant now) {
        db.update("UPDATE game_play_sessions SET sequence=?,paused=?,last_seen_at=?,played_ms=played_ms+? WHERE id=?",sequence,paused,Timestamp.from(now),elapsed,row.id());
        if(elapsed==0)return;
        db.update("UPDATE game_player_stats SET played_ms=played_ms+?,last_played_at=?,updated_at=? WHERE user_id=? AND game_id=?",elapsed,Timestamp.from(now),Timestamp.from(now),row.user(),row.game());
        // Split a heartbeat across UTC midnight so the 14-day window never invents time.
        Instant from=now.minusMillis(elapsed);
        while(from.isBefore(now)) {
            LocalDate day=from.atOffset(ZoneOffset.UTC).toLocalDate();
            Instant end=day.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
            if(end.isAfter(now))end=now;
            db.update("INSERT INTO game_play_days(user_id,game_id,day,played_ms) VALUES (?,?,?,?) ON CONFLICT(user_id,game_id,day) DO UPDATE SET played_ms=game_play_days.played_ms+excluded.played_ms",row.user(),row.game(),java.sql.Date.valueOf(day),Duration.between(from,end).toMillis());
            from=end;
        }
    }
    long seconds(UUID user,UUID game) {return db.queryForObject("SELECT played_ms/1000 FROM game_player_stats WHERE user_id=? AND game_id=?",Long.class,user,game);}
    void end(UUID id,Instant now) {db.update("UPDATE game_play_sessions SET ended_at=coalesce(ended_at,?) WHERE id=?",Timestamp.from(now),id);}
    Row attachServer(UUID id,UUID key,String token) {db.update("UPDATE game_play_sessions SET key_id=?,token_hash=? WHERE id=?",key,ProgressionSecrets.hash(token),id);return get(id);}
}
