package com.gavix.games;

import com.gavix.shared.ApiException;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.UUID;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DesktopDistribution {
    public record Package(UUID gameId,UUID releaseId,String title,String versionLabel,long bytes,String sha256,String entryPoint,String etag){}
    public record Page(List<Package> items,boolean hasMore){}
    public record Ticket(Package manifest,String url,int expiresIn){}
    private static final String FROM="""
        FROM desktop_distribution d JOIN game_releases r ON r.id=d.release_id
        JOIN games g ON g.id=r.game_id JOIN users u ON u.id=r.owner_id
        """;
    private static final String ELIGIBLE="""
        (r.id=g.current_release_id AND r.state='PUBLISHED' AND r.platform='HTML5' AND r.html_ready
         AND r.reviewed_by IS NOT NULL AND u.status='ACTIVE' AND r.owner_id<>d.checked_by)
        """;
    private static final String READY=" SELECT r.game_id,r.id,r.title,r.version_label,r.file_bytes,r.sha256,d.entry_point,d.object_etag "+FROM+" WHERE d.state='READY' AND "+ELIGIBLE;
    private final JdbcTemplate db;
    private final GameStorage source;
    private final DesktopObjects objects;
    DesktopDistribution(JdbcTemplate db,GameStorage source,DesktopObjects objects){this.db=db;this.source=source;this.objects=objects;}
    public Page catalog(int page){
        if(page<0||page>10000)throw new ApiException(400,"INVALID_REQUEST");
        if(!objects.enabled())return new Page(List.of(),false);
        var rows=db.query(READY+" ORDER BY r.title,r.id LIMIT 25 OFFSET ?",this::manifest,page*24);
        return new Page(rows.stream().limit(24).toList(),rows.size()>24);
    }
    public Ticket ticket(UUID id){
        var m=db.query(READY+" AND r.id=?",this::manifest,id).stream().findFirst().orElseThrow(()->new ApiException(404,"GAME_NOT_FOUND"));
        return new Ticket(m,objects.sign(key(m.releaseId(),m.sha256())),180);
    }
    @Transactional
    public void approve(UUID release,UUID reviewer,String entry) {
        if(!objects.enabled())throw new ApiException(503,"DESKTOP_STORAGE_DISABLED");
        if(entry==null)throw new ApiException(400,"ENTRY_REQUIRED");
        SafeHtmlArchive.validateEntry(entry);
        int ok=db.update("""
            INSERT INTO desktop_distribution(release_id,checked_by,entry_point,state)
            SELECT r.id,?,?, 'DISTRIBUTING' FROM game_releases r JOIN games g ON g.current_release_id=r.id
            JOIN users u ON u.id=r.owner_id WHERE r.id=? AND r.owner_id<>? AND r.platform='HTML5'
            AND coalesce(r.entry_point,'index.html')=? AND r.html_ready AND r.reviewed_by IS NOT NULL AND r.state='PUBLISHED' AND u.status='ACTIVE'
            ON CONFLICT(release_id) DO UPDATE SET checked_by=excluded.checked_by,entry_point=excluded.entry_point,
            state='DISTRIBUTING',next_attempt=now() WHERE desktop_distribution.state='REVOKED'
            """,reviewer,entry,release,reviewer,entry);
        if(ok!=1)throw new ApiException(409,"DESKTOP_NOT_ELIGIBLE");
    }
    public void revoke(UUID release){db.update("UPDATE desktop_distribution SET state='WITHDRAWING',next_attempt=now() WHERE release_id=? AND state<>'REVOKED'",release);}
    @Scheduled(fixedDelayString="${gavix.distribution.poll-ms:15000}")
    @Transactional
    public void processOne(){
        if(!objects.enabled())return;
        var jobs=db.query("SELECT r.id,r.storage_key,r.file_bytes,r.sha256,("+ELIGIBLE+") IS TRUE AS eligible,d.state "+FROM+
          " WHERE d.next_attempt<=now() AND (d.state IN ('WITHDRAWING','DISTRIBUTING') OR (d.state='READY' AND ("+ELIGIBLE+") IS NOT TRUE)) ORDER BY d.next_attempt LIMIT 1 FOR UPDATE OF d SKIP LOCKED",
          (rs,i)->new Job(rs.getObject(1,UUID.class),rs.getString(2),rs.getLong(3),rs.getString(4),rs.getBoolean(5),rs.getString(6)));
        if(jobs.isEmpty())return;
        var j=jobs.getFirst();String object=key(j.id(),j.hash());
        try{
            if(!j.valid() || j.state().equals("WITHDRAWING")){
                objects.remove(object);db.update("UPDATE desktop_distribution SET state='REVOKED',object_etag=NULL WHERE release_id=?",j.id());return;
            }
            String etag;
            try(var in=source.open(j.driveKey())){etag=objects.copy(object,in,j.bytes(),j.hash());}
            db.update("UPDATE desktop_distribution SET state='READY',object_etag=? WHERE release_id=?",etag,j.id());
        }catch(Exception err){
            db.update("UPDATE desktop_distribution SET next_attempt=now()+interval '1 minute' WHERE release_id=?",j.id());
            LoggerFactory.getLogger(getClass()).warn("desktop_distribution_retry release={} type={}",j.id(),err.getClass().getSimpleName());
        }
    }
    private record Job(UUID id,String driveKey,long bytes,String hash,boolean valid,String state){}
    private static String key(UUID id,String hash){return "desktop/"+id+"/"+hash+".zip";}
    private Package manifest(ResultSet r,int row)throws SQLException{return new Package(r.getObject(1,UUID.class),r.getObject(2,UUID.class),r.getString(3),r.getString(4),r.getLong(5),r.getString(6),r.getString(7),r.getString(8));}
}
