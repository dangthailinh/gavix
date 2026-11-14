package com.gavix.games;

import com.gavix.identity.application.CreatorAccess;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.transaction.PlatformTransactionManager;

@Service
class StudioLibrary {
    private final JdbcTemplate db;
    private final ReleaseRepository releases;
    private final StudioMedia media;
    private final CreatorAccess access;
    private final DriveProperties config;
    private final GameStorage storage;
    private final TransactionTemplate tx;
    private final DraftRepository drafts;
    StudioLibrary(JdbcTemplate db, ReleaseRepository releases, StudioMedia media, CreatorAccess access,
            DriveProperties config, GameStorage storage, PlatformTransactionManager manager,DraftRepository drafts) {
        this.db=db; this.releases=releases; this.media=media; this.access=access; this.config=config; this.storage=storage;
        this.tx=new TransactionTemplate(manager);
        this.drafts=drafts;
    }
    StudioDtos.Games games(AccountPrincipal actor,String query,String filter,int page) {
        access.requireCreator(actor);
        if(page<0 || page>1000) throw new ApiException(422,"INVALID_PAGE");
        if(!Set.of("all","draft","processing","published","attention").contains(filter)) throw new ApiException(422,"INVALID_FILTER");
        List<Object> args=new ArrayList<>(); args.add(actor.id());
        String where="g.owner_id=? AND (d.game_id IS NOT NULL OR r.id IS NOT NULL)";
        if(query!=null && !query.isBlank()) {where+=" AND position(lower(?) in lower(coalesce(d.title,r.title)))>0";args.add(query.substring(0,Math.min(query.length(),80)));}
        where+=switch(filter) {
            case "draft" -> " AND r.id IS NULL";
            case "processing" -> " AND r.state IN ('CREATING','UPLOADING','QUEUED','SCANNING','AWAITING_REVIEW','PUBLISHING')";
            case "published" -> " AND EXISTS(SELECT 1 FROM game_releases p WHERE p.id=g.current_release_id AND p.state='PUBLISHED')";
            case "attention" -> " AND (r.state IN ('REJECTED','DELETE_PENDING','DELETED') OR r.reason IS NOT NULL)";
            default -> "";
        };
        args.add(page*20);
        var rows=db.query("""
                SELECT g.id,coalesce(d.title,r.title) title,coalesce(d.platform,r.platform) platform,d.game_id draft_id,
                g.current_release_id,r.id release_id,coalesce(r.state,'DRAFT') state,r.reason,
                (SELECT count(*) FROM game_releases v WHERE v.game_id=g.id) versions,
                greatest(g.created_at,d.updated_at,r.updated_at) updated_at
                FROM games g LEFT JOIN game_drafts d ON d.game_id=g.id
                LEFT JOIN LATERAL (SELECT * FROM game_releases x WHERE x.game_id=g.id ORDER BY x.created_at DESC,x.id DESC LIMIT 1) r ON true
                WHERE
                """+where+" ORDER BY updated_at DESC,g.id DESC LIMIT 21 OFFSET ?",
                (r,n)->new StudioDtos.Game(r.getObject("id",UUID.class),r.getString("title"),r.getString("platform"),
                    r.getObject("draft_id",UUID.class),r.getObject("current_release_id",UUID.class),r.getObject("release_id",UUID.class),
                    r.getString("state"),r.getString("reason"),r.getInt("versions"),r.getTimestamp("updated_at").toInstant()),args.toArray());
        return new StudioDtos.Games(rows.stream().limit(20).toList(),page,rows.size()>20);
    }
    GameDtos.Page versions(AccountPrincipal actor,UUID game,int page) {
        access.requireCreator(actor); media.ownedGame(actor.id(),game);
        return releases.page(actor.id(),false,null,null,null,page,game);
    }
    StudioDtos.Game game(AccountPrincipal actor,UUID game) {
        access.requireCreator(actor);media.ownedGame(actor.id(),game);
        var builds=versions(actor,game,0).items();
        var latest=builds.isEmpty()?null:builds.getFirst();
        var saved=db.query("SELECT game_id FROM game_drafts WHERE game_id=?",(r,n)->r.getObject(1,UUID.class),game);
        var draft=saved.isEmpty()?null:drafts.owned(actor.id(),game);
        return new StudioDtos.Game(game,draft!=null?draft.title():latest==null?"":latest.title(),
            draft!=null?draft.platform():latest==null?"HTML5":latest.platform(),draft==null?null:game,
            db.queryForObject("SELECT current_release_id FROM games WHERE id=?",UUID.class,game),latest==null?null:latest.id(),
            latest==null?"DRAFT":latest.state(),latest==null?null:latest.reason(),
            db.queryForObject("SELECT count(*) FROM game_releases WHERE game_id=?",Integer.class,game),
            draft!=null?draft.updatedAt():latest==null?java.time.Instant.now():latest.updatedAt());
    }
    GameDtos.Release release(AccountPrincipal actor,UUID id) {
        access.requireCreator(actor); return releases.owned(id,actor.id()).view();
    }
    DraftDtos.Draft edit(AccountPrincipal actor,UUID game) {
        access.requireCreator(actor);media.ownedGame(actor.id(),game);
        var latest=versions(actor,game,0).items();
        if(latest.isEmpty()) return drafts.owned(actor.id(),game);
        return drafts.fromRelease(actor.id(),latest.getFirst());
    }
    StudioDtos.Usage usage(AccountPrincipal actor) {
        access.requireCreator(actor);
        return db.queryForObject("""
            SELECT coalesce(sum(file_bytes) FILTER(WHERE state<>'DELETED'),0) used,
            coalesce(sum(file_bytes) FILTER(WHERE state='DELETE_PENDING'),0) cleanup,
            count(*) FILTER(WHERE state IN ('CREATING','UPLOADING')) pending,
            (SELECT coalesce(sum(octet_length(content)),0) FROM studio_media WHERE owner_id=?) media
            FROM game_releases WHERE owner_id=?
            """,(r,n)->new StudioDtos.Usage(r.getLong("used"),DriveProperties.USER_QUOTA,r.getLong("cleanup"),
                r.getLong("media"),r.getInt("pending"),2),actor.id(),actor.id());
    }
    List<GameDtos.Release> duplicates(AccountPrincipal actor,String hash) {
        access.requireCreator(actor);
        if(!hash.matches("[a-f0-9]{64}")) throw new ApiException(422,"INVALID_HASH");
        return db.query("SELECT id FROM game_releases WHERE owner_id=? AND sha256=? AND state<>'DELETED' ORDER BY created_at DESC LIMIT 5",
                (r,n)->r.getObject("id",UUID.class),actor.id(),hash).stream().map(id->releases.get(id).view()).toList();
    }
    GameDtos.Release activate(AccountPrincipal actor,UUID id,UUID expected) {
        access.requireCreator(actor);
        if(!config.enabled() || !config.scanEnabled()) throw new ApiException(503,"SCANNER_UNAVAILABLE");
        var row=releases.owned(id,actor.id());
        if(!row.view().state().equals("PUBLISHED") || (row.view().platform().equals("HTML5") && !row.view().htmlReady()))
            throw new ApiException(409,"RELEASE_NOT_PUBLISHED");
        var file=storage.inspect(row.key()); ReleaseService.verify(row,file,true);
        if(!file.publicRead()) throw new ApiException(409,"RELEASE_NOT_PUBLISHED");
        return tx.execute(status -> {
            UUID current=db.queryForObject("SELECT current_release_id FROM games WHERE id=? AND owner_id=? FOR UPDATE",UUID.class,row.view().gameId(),actor.id());
            if(!Objects.equals(current,expected)) throw new ApiException(409,"CURRENT_RELEASE_CHANGED");
            // Lock the release too: a concurrent withdrawal must not become the selected version.
            String state=db.queryForObject("SELECT state FROM game_releases WHERE id=? FOR UPDATE",String.class,id);
            if(!"PUBLISHED".equals(state)) throw new ApiException(409,"RELEASE_NOT_PUBLISHED");
            db.update("UPDATE games SET current_release_id=? WHERE id=?",id,row.view().gameId());
            return releases.get(id).view();
        });
    }
}
