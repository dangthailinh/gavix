package com.gavix.aigames;

import com.gavix.shared.ApiException;
import java.sql.*;
import java.time.Instant;
import java.util.*;
import java.util.function.Supplier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.ObjectMapper;

@Repository
class AiGameRepository {
    record Work(UUID id,UUID jobId,String source,String kind,String url,UUID gameId,UUID lease,int attempts) {}
    private static final String SELECT="""
        SELECT g.*,COALESCE((SELECT jsonb_agg(jsonb_build_object('source',s.source,'sourceId',s.source_id,'sourceUrl',s.source_url)
        ORDER BY s.source,s.source_id) FROM ai_game_sources s WHERE s.game_id=g.id),'[]'::jsonb)::text AS sources FROM ai_games g
        """;
    private final JdbcTemplate db; private final ObjectMapper json;private final TransactionTemplate transactions;
    AiGameRepository(JdbcTemplate db,ObjectMapper json,PlatformTransactionManager manager) {this.db=db;this.json=json;transactions=new TransactionTemplate(manager);}
    <T> T transaction(Supplier<T> fn) {return transactions.execute(status->fn.get());}
    void edit(UUID id,AiGameDtos.Edit edit) {
        db.update("UPDATE ai_games SET title=?,description=?,genres=?::text[],edited=true,version=version+1,updated_at=now() WHERE id=?",
                edit.title().strip(),edit.description().strip(),array(AiGameSource.labels(edit.genres())),id);
    }
    void publish(UUID id) {
        db.update("UPDATE ai_games SET visibility='PUBLISHED',embed_status='VERIFIED',check_reason=NULL,version=version+1,updated_at=now() WHERE id=?",id);
    }
    void hide(UUID id) {
        db.update("UPDATE ai_games SET visibility='HIDDEN',version=version+1,updated_at=now() WHERE id=?",id);
    }
    void publishWithoutReview(UUID id) {
        db.update("UPDATE ai_games SET visibility='PUBLISHED',version=version+1,updated_at=now() WHERE id=?",id);
    }
    AiGameDtos.Page page(boolean admin,String q,String genre,String model,String source,String state,int page) {
        if(page<0 || page>10000 || q.length()>100 || genre.length()>80 || model.length()>80
                || !Set.of("","TRYAIGAME","AI8GAMES").contains(source) || !Set.of("","DRAFT","PUBLISHED","HIDDEN").contains(state))throw new ApiException(400,"INVALID_REQUEST");
        String sql=SELECT+" WHERE (? OR g.visibility='PUBLISHED') AND (?='' OR g.visibility=?) "
                +"AND (?='' OR position(lower(?) in lower(g.title||' '||g.creator))>0) "
                +"AND (?='' OR EXISTS(SELECT 1 FROM unnest(g.genres) v WHERE lower(v)=lower(?))) "
                +"AND (?='' OR EXISTS(SELECT 1 FROM unnest(g.models) v WHERE lower(v)=lower(?))) "
                +"AND (?='' OR EXISTS(SELECT 1 FROM ai_game_sources s WHERE s.game_id=g.id AND s.source=?)) ORDER BY g.created_at DESC,g.id LIMIT 25 OFFSET ?";
        var rows=db.query(sql,this::map,admin,state,state,q,q,genre,genre,model,model,source,source,page*24);
        return new AiGameDtos.Page(rows.stream().limit(24).toList(),page,rows.size()>24);
    }
    AiGameDtos.Game get(UUID id) {return db.query(SELECT+" WHERE g.id=?",this::map,id).stream().findFirst().orElseThrow(()->new ApiException(404,"AI_GAME_NOT_FOUND"));}
    AiGameDtos.Game lock(UUID id,long version) {
        var versions=db.query("SELECT version FROM ai_games WHERE id=? FOR UPDATE",(r,n)->r.getLong(1),id);
        if(versions.isEmpty())throw new ApiException(404,"AI_GAME_NOT_FOUND");
        if(versions.getFirst()!=version)throw new ApiException(412,"AI_GAME_VERSION_CONFLICT");return get(id);
    }
    void audit(UUID game,UUID actor,String action,String note) {
        db.update("INSERT INTO ai_game_audit(id,game_id,actor_id,action,note) VALUES (?,?,?,?,?)",UUID.randomUUID(),game,actor,action,note);
    }
    AiGameDtos.History history(UUID game) {return new AiGameDtos.History(db.query("SELECT id,action,note,created_at FROM ai_game_audit WHERE game_id=? ORDER BY created_at DESC,id DESC LIMIT 100",
            (r,n)->new AiGameDtos.Audit(r.getObject(1,UUID.class),r.getString(2),r.getString(3),r.getTimestamp(4).toInstant()),game));}
    AiGameDtos.Job start(String source,UUID actor) {
        return transaction(()->{
            db.queryForObject("SELECT pg_advisory_xact_lock(1160001)",Object.class);
            var running=db.query("SELECT id FROM ai_game_import_jobs WHERE source=? AND state='RUNNING'",(r,n)->r.getObject(1,UUID.class),source);
            if(!running.isEmpty())return job(running.getFirst());
            UUID id=UUID.randomUUID();db.update("INSERT INTO ai_game_import_jobs(id,source,requested_by) VALUES (?,?,?)",id,source,actor);
            enqueue(id,"CATALOG",source.equals("TRYAIGAME")?"https://tryaigame.com/":"https://ai8games.com/",null);return job(id);
        });
    }
    AiGameDtos.Job recheck(UUID game,UUID actor,long version) {
        return transaction(()->{
            var row=lock(game,version);var source=row.sources().getFirst().source();
            db.queryForObject("SELECT pg_advisory_xact_lock(1160001)",Object.class);
            if(Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM ai_game_import_jobs WHERE source=? AND state='RUNNING')",Boolean.class,source)))
                throw new ApiException(409,"AI_IMPORT_ALREADY_RUNNING");
            UUID job=UUID.randomUUID();db.update("INSERT INTO ai_game_import_jobs(id,source,requested_by) VALUES (?,?,?)",job,source,actor);
            enqueue(job,"CHECK",row.playUrl(),game);audit(game,actor,"CHECK_REQUESTED","");return job(job);
        });
    }
    private void enqueue(UUID job,String kind,String url,UUID game) {
        int size=db.queryForObject("SELECT count(*) FROM ai_game_import_items WHERE job_id=?",Integer.class,job);
        if(size>=1000)throw new ApiException(422,"AI_IMPORT_LIMIT");
        db.update("INSERT INTO ai_game_import_items(id,job_id,kind,url,game_id) VALUES (?,?,?,?,?) ON CONFLICT(job_id,kind,url) DO NOTHING",UUID.randomUUID(),job,kind,url,game);
    }
    Optional<Work> claim() {
        UUID lease=UUID.randomUUID();
        return transaction(()->db.query("""
            WITH picked AS (SELECT i.id FROM ai_game_import_items i JOIN ai_game_import_jobs j ON j.id=i.job_id
              WHERE j.state='RUNNING' AND ((i.state='PENDING' AND i.next_attempt_at<=now()) OR (i.state='RUNNING' AND i.lease_until<now()))
              ORDER BY i.next_attempt_at,i.id FOR UPDATE OF i SKIP LOCKED LIMIT 1)
            UPDATE ai_game_import_items i SET state='RUNNING',attempts=attempts+1,lease_id=?,lease_until=now()+interval '3 minutes'
              FROM picked p,ai_game_import_jobs j WHERE i.id=p.id AND j.id=i.job_id
              RETURNING i.*,j.source
            """,(r,n)->new Work(r.getObject("id",UUID.class),r.getObject("job_id",UUID.class),r.getString("source"),r.getString("kind"),r.getString("url"),
                    r.getObject("game_id",UUID.class),r.getObject("lease_id",UUID.class),r.getInt("attempts")),lease).stream().findFirst());
    }
    private boolean owns(Work work) {
        return !db.query("SELECT id FROM ai_game_import_items WHERE id=? AND lease_id=? AND state='RUNNING' AND lease_until>now() FOR UPDATE",
                (r,n)->r.getObject(1,UUID.class),work.id(),work.lease()).isEmpty();
    }
    void parsed(Work work,AiGameSource.Parsed parsed) {
        transaction(()->{
            if(!owns(work))return null;
            lockJob(work.jobId());
            for(var link:parsed.links())enqueue(work.jobId(),link.kind(),link.url(),null);
            for(var candidate:parsed.games())ingest(work,candidate);
            db.update("UPDATE ai_game_import_jobs SET excluded=excluded+? WHERE id=?",parsed.excluded(),work.jobId());
            done(work);return null;
        });
    }
    private void ingest(Work work,AiGameSource.Candidate c) {
        db.queryForObject("SELECT pg_advisory_xact_lock(1160002)",Object.class);
        var matches=db.query("SELECT game_id FROM ai_game_sources WHERE source=? AND source_id=?",(r,n)->r.getObject(1,UUID.class),c.source(),c.sourceId());
        var byUrl=db.query("SELECT id FROM ai_games WHERE play_url=?",(r,n)->r.getObject(1,UUID.class),c.playUrl());
        if(!matches.isEmpty() && !byUrl.isEmpty() && !matches.getFirst().equals(byUrl.getFirst()))throw new ApiException(409,"AI_GAME_SOURCE_CONFLICT");
        boolean added=matches.isEmpty() && byUrl.isEmpty();UUID id=added?UUID.randomUUID():(!matches.isEmpty()?matches.getFirst():byUrl.getFirst());
        if(added)db.update("""
            INSERT INTO ai_games(id,title,creator,creator_url,play_url,thumbnail_url,genres,models,languages,access_status)
            VALUES (?,?,?,?,?,?,?::text[],?::text[],?::text[],?)
            """,id,c.title(),c.creator(),c.creatorUrl(),c.playUrl(),c.thumbnailUrl(),array(c.genres()),array(c.models()),array(c.languages()),c.accessStatus());
        else {
            db.queryForObject("SELECT version FROM ai_games WHERE id=? FOR UPDATE",Long.class,id);
            var old=get(id);boolean moved=!old.playUrl().equals(c.playUrl());
            if(moved) {
                db.update("UPDATE ai_games SET play_url=?,embed_url=NULL,embed_status='UNCHECKED',embed_origins='{}',checked_at=NULL,check_reason='AI_GAME_URL_CHANGED',version=version+1,updated_at=now() WHERE id=?",c.playUrl(),id);
                audit(id,null,"SOURCE_URL_CHANGED",AiGameSource.text(c.playUrl(),1000));
            }
            db.update("""
                UPDATE ai_games SET title=CASE WHEN edited THEN title ELSE ? END,creator=?,creator_url=?,thumbnail_url=?,
                genres=CASE WHEN edited THEN genres ELSE ?::text[] END,
                models=ARRAY(SELECT DISTINCT unnest(models || ?::text[])),languages=ARRAY(SELECT DISTINCT unnest(languages || ?::text[])),
                version=version+1,updated_at=now() WHERE id=?
                """,c.title(),c.creator(),c.creatorUrl(),c.thumbnailUrl(),array(c.genres()),array(c.models()),array(c.languages()),id);
            // A source's unknown/default access label must not erase an observed login wall.
            if(moved || !"AI_GAME_LOGIN_REQUIRED".equals(old.checkReason()))
                db.update("UPDATE ai_games SET access_status=? WHERE id=?",c.accessStatus(),id);
        }
        db.update("INSERT INTO ai_game_sources(source,source_id,game_id,source_url) VALUES (?,?,?,?) ON CONFLICT(source,source_id) DO UPDATE SET source_url=EXCLUDED.source_url,last_seen_at=now()",c.source(),c.sourceId(),id,c.sourceUrl());
        enqueue(work.jobId(),"CHECK",c.playUrl(),id);
        db.update("UPDATE ai_game_import_jobs SET "+(added?"added=added+1":"updated=updated+1")+" WHERE id=?",work.jobId());
        if(added)audit(id,null,"DISCOVERED",c.source());
    }
    void checked(Work work,AiGameEmbedCheck.Result check) {
        transaction(()->{
            if(!owns(work))return null;
            lockJob(work.jobId());
            db.queryForObject("SELECT version FROM ai_games WHERE id=? FOR UPDATE",Long.class,work.gameId());
            var old=get(work.gameId());
            if(old.playUrl().equals(work.url())) {
                String target=Set.of("VERIFIED","CANDIDATE").contains(check.status())?(check.embedUrl()==null?work.url():check.embedUrl()):null;
                boolean retain=old.embedStatus().equals("VERIFIED") && check.status().equals("CANDIDATE") && old.embedOrigins().equals(check.origins())
                        && Objects.equals(old.embedUrl()==null?old.playUrl():old.embedUrl(),target);
                boolean retainFailure=check.status().equals("CANDIDATE") && Objects.equals(old.embedUrl(),target)
                        && Set.of("AI_GAME_NESTED_FRAME_DENIED","AI_GAME_UPSTREAM_RUNTIME_ERROR","AI_GAME_NO_PUBLIC_PLAYER","AI_GAME_LOGIN_REQUIRED")
                            .contains(Objects.toString(old.checkReason(),""));
                db.update("""
                    UPDATE ai_games SET embed_status=?,embed_origins=?::text[],embed_url=?,check_reason=?,checked_at=now(),
                    version=version+1,updated_at=now() WHERE id=?
                    """,retain||retainFailure?old.embedStatus():check.status(),array(retainFailure?old.embedOrigins():check.origins()),
                    target,retain||retainFailure?old.checkReason():check.reason(),work.gameId());
                audit(work.gameId(),null,"EMBED_CHECK",check.status());
                if(check.status().equals("ERROR")) {
                    db.update("UPDATE ai_game_import_jobs SET errors=errors+1 WHERE id=?",work.jobId());
                    db.update("UPDATE ai_game_import_items SET state='ERROR',lease_id=NULL,lease_until=NULL,error_code=? WHERE id=?",check.reason(),work.id());
                    finish(work.jobId());return null;
                }
            }
            done(work);return null;
        });
    }
    void failed(Work work,String code,int retrySeconds) {
        transaction(()->{
            if(!owns(work))return null;
            lockJob(work.jobId());
            boolean retry=retrySeconds>0 && work.attempts()<3;
            db.update("UPDATE ai_game_import_items SET state=?,next_attempt_at=now()+(? * interval '1 second'),lease_id=NULL,lease_until=NULL,error_code=? WHERE id=?",
                    retry?"PENDING":"ERROR",Math.max(1,retrySeconds),code,work.id());
            if(!retry) {
                db.update("UPDATE ai_game_import_jobs SET errors=errors+1 WHERE id=?",work.jobId());
                if(work.gameId()!=null)db.update("UPDATE ai_games SET embed_status='ERROR',embed_origins='{}',embed_url=NULL,check_reason=?,checked_at=now(),version=version+1 WHERE id=? AND play_url=?",code,work.gameId(),work.url());
            }
            finish(work.jobId());return null;
        });
    }
    private void done(Work work) {db.update("UPDATE ai_game_import_items SET state='DONE',lease_id=NULL,lease_until=NULL,error_code=NULL WHERE id=?",work.id());finish(work.jobId());}
    // Serialize completions so two last items cannot both observe the other as RUNNING.
    private void lockJob(UUID job) {db.queryForObject("SELECT id FROM ai_game_import_jobs WHERE id=? FOR UPDATE",UUID.class,job);}
    private void finish(UUID job) {
        db.update("""
            UPDATE ai_game_import_jobs j SET state=CASE WHEN errors>0 THEN 'FAILED' ELSE 'COMPLETED' END,finished_at=now()
            WHERE id=? AND NOT EXISTS(SELECT 1 FROM ai_game_import_items i WHERE i.job_id=j.id AND i.state IN ('PENDING','RUNNING'))
            """,job);
    }
    AiGameDtos.Jobs jobs() {return new AiGameDtos.Jobs(db.query("SELECT id FROM ai_game_import_jobs ORDER BY created_at DESC LIMIT 20",(r,n)->job(r.getObject(1,UUID.class))));}
    AiGameDtos.Job job(UUID id) {
        return db.query("""
            SELECT j.*,(SELECT count(*) FROM ai_game_import_items WHERE job_id=j.id) total,
            (SELECT count(*) FROM ai_game_import_items WHERE job_id=j.id AND state IN ('DONE','ERROR')) completed,
            ARRAY(SELECT DISTINCT error_code FROM ai_game_import_items WHERE job_id=j.id AND error_code IS NOT NULL) error_codes FROM ai_game_import_jobs j WHERE id=?
            """,(r,n)->new AiGameDtos.Job(id,r.getString("source"),r.getString("state"),r.getInt("added"),r.getInt("updated"),r.getInt("excluded"),r.getInt("errors"),
                    r.getInt("total"),r.getInt("completed"),instant(r,"created_at"),instant(r,"finished_at"),strings(r,"error_codes")),id).stream().findFirst().orElseThrow(()->new ApiException(404,"AI_JOB_NOT_FOUND"));
    }
    private AiGameDtos.Game map(ResultSet r,int n) throws SQLException {
        return new AiGameDtos.Game(r.getObject("id",UUID.class),r.getString("title"),r.getString("description"),r.getString("creator"),r.getString("creator_url"),r.getString("play_url"),r.getString("embed_url"),r.getString("thumbnail_url"),
                strings(r,"genres"),strings(r,"models"),strings(r,"languages"),r.getString("access_status"),r.getString("embed_status"),strings(r,"embed_origins"),r.getString("check_reason"),instant(r,"checked_at"),
                r.getString("visibility"),r.getLong("version"),Arrays.asList(json.readValue(r.getString("sources"),AiGameDtos.Source[].class)));
    }
    static String array(List<String> values) {return "{"+String.join(",",values.stream().map(v->"\""+v.replace("\\","\\\\").replace("\"","\\\"")+"\"").toList())+"}";}
    private static List<String> strings(ResultSet r,String key) throws SQLException {return Arrays.asList((String[])r.getArray(key).getArray());}
    private static Instant instant(ResultSet r,String key) throws SQLException {Timestamp t=r.getTimestamp(key);return t==null?null:t.toInstant();}
}
