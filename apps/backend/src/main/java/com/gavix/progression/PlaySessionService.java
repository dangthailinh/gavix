package com.gavix.progression;

import com.gavix.games.ProgressionGames;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.infrastructure.AuthRateLimiter;
import com.gavix.shared.ApiException;
import java.time.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.gavix.progression.ProgressionDtos.*;

@Service
class PlaySessionService {
    private final PlaySessionRepository repository;
    private final ProgressionCatalogService catalogs;
    private final CatalogRepository catalogRepository;
    private final ProgressionGames games;
    private final ProgressionAwards awards;
    private final ProgressionTime time;
    private final AuthRateLimiter limiter;
    private final com.gavix.identity.application.SessionPresence presence;
    PlaySessionService(PlaySessionRepository repository,ProgressionCatalogService catalogs,CatalogRepository catalogRepository,
            ProgressionGames games,ProgressionAwards awards,ProgressionTime time,AuthRateLimiter limiter,com.gavix.identity.application.SessionPresence presence) {
        this.repository=repository;this.catalogs=catalogs;this.catalogRepository=catalogRepository;this.games=games;this.awards=awards;this.time=time;this.limiter=limiter;this.presence=presence;
    }
    private void player(UUID id,long version) {
        var player=repository.lockPlayer(id);
        if(player.authVersion()!=version) throw new ApiException(401,"PLAY_SESSION_REVOKED");
        if(!player.verified()) throw new ApiException(403,"VERIFIED_ACCOUNT_REQUIRED");
        if(player.moderated()) throw new ApiException(403,"PROFILE_MODERATED");
    }
    private void limited(UUID id,String operation,int max) {
        if(limiter.acquire("play:"+operation+":"+id,max,Duration.ofMinutes(1))>0) throw new ApiException(429,"RATE_LIMITED");
    }
    private void enabled(UUID game) {
        if(catalogRepository.shared(game).filter(r->!r.enabled()).isPresent()) throw new ApiException(403,"PROGRESSION_DISABLED");
    }
    private void reclaimRevokedWeb(UUID user) {
        for(var row:repository.active(user,time.now())) if(row.channel().equals("WEB") && !presence.active(row.webReference())) repository.end(row.id(),time.now());
    }
    @Transactional public Session start(AccountPrincipal actor,Start body,String webSession) {
        enabled(body.gameId());player(actor.id(),actor.authVersion());limited(actor.id(),"start",15);
        reclaimRevokedWeb(actor.id());
        var game=games.published(body.gameId());
        if(!game.platform().equals("HTML5") || !game.playable()) throw new ApiException(409,"GAME_NOT_PLAYABLE");
        var prior=repository.byRequest(actor.id(),body.clientRequestId());
        if(prior.isPresent()) {
            var row=prior.get();
            if(!row.game().equals(body.gameId()) || !row.channel().equals("WEB") || !Objects.equals(row.webHash(),ProgressionSecrets.hash(webSession))) throw new ApiException(409,"PLAY_REQUEST_CONFLICT");
            return row.view();
        }
        return repository.create(actor.id(),game.id(),game.releaseId(),body.clientRequestId(),actor.authVersion(),ProgressionSecrets.hash(webSession),presence.reference(webSession),null,null,time.now()).view();
    }
    @Transactional public LinkCode grant(AccountPrincipal actor,UUID gameId) {
        enabled(gameId);player(actor.id(),actor.authVersion());limited(actor.id(),"grant",5);
        games.webPublished(gameId);
        var web=repository.active(actor.id(),time.now()).stream()
            .filter(row->row.game().equals(gameId) && row.channel().equals("WEB")).findFirst()
            .orElseThrow(()->new ApiException(409,"WEB_PLAY_SESSION_REQUIRED"));
        valid(web,time.now());
        var catalog=catalogRepository.find(gameId);
        if(catalog.isEmpty() || catalog.get().keyId()==null) throw new ApiException(409,"GAME_SERVER_NOT_CONFIGURED");
        String code=ProgressionSecrets.create();Instant expires=time.now().plusSeconds(300);
        repository.grant(ProgressionSecrets.hash(code),actor.id(),gameId,actor.authVersion(),expires);return new LinkCode(code,expires);
    }
    @Transactional public ServerSession exchange(String key,Exchange body) {
        var catalog=catalogs.authenticate(key);Instant now=time.now();
        String hash=ProgressionSecrets.hash(body.code());
        var grant=repository.grant(hash).orElseThrow(()->new ApiException(401,"INVALID_GAME_LINK_CODE"));
        if(!catalog.game().equals(grant.game()) || grant.consumed()!=null || !grant.expires().isAfter(now)) throw new ApiException(401,"INVALID_GAME_LINK_CODE");
        player(grant.user(),grant.authVersion());
        reclaimRevokedWeb(grant.user());
        if(!repository.consume(hash,now)) throw new ApiException(401,"INVALID_GAME_LINK_CODE");
        if(repository.byRequest(grant.user(),body.clientRequestId()).isPresent()) throw new ApiException(409,"PLAY_REQUEST_CONFLICT");
        var game=games.webPublished(grant.game());String token=ProgressionSecrets.create();
        var active=repository.active(grant.user(),now);
        if(!active.isEmpty() && active.getFirst().game().equals(game.id()) && active.getFirst().channel().equals("WEB")) {
            // HTML5 server events attach to the browser's existing clock, never a second clock.
            var row=active.getFirst();valid(row,now);
            return new ServerSession(token,repository.attachServer(row.id(),catalog.keyId(),token).view());
        }
        throw new ApiException(409,"WEB_PLAY_SESSION_REQUIRED");
    }
    private PlaySessionRepository.Row web(AccountPrincipal actor,UUID id,String webSession) {
        var initial=repository.get(id);enabled(initial.game());player(actor.id(),actor.authVersion());
        var row=repository.get(id);
        if(!row.user().equals(actor.id()) || !row.channel().equals("WEB") || !Objects.equals(row.webHash(),ProgressionSecrets.hash(webSession))) throw new ApiException(404,"PLAY_SESSION_NOT_FOUND");
        return row;
    }
    private PlaySessionRepository.Row server(String key,String token) {
        var catalog=catalogs.authenticate(key);var initial=repository.token(token);
        if(!initial.game().equals(catalog.game()) || !Objects.equals(initial.key(),catalog.keyId())) throw new ApiException(401,"INVALID_PLAY_SESSION_TOKEN");
        if(!initial.channel().equals("WEB")) throw new ApiException(403,"PROGRESSION_WEB_ONLY");
        player(initial.user(),initial.authVersion());return repository.get(initial.id());
    }
    private void valid(PlaySessionRepository.Row row,Instant now) {
        if(row.ended()!=null || !row.expires().isAfter(now)) throw new ApiException(409,"PLAY_SESSION_ENDED");
        if(row.channel().equals("WEB") && !presence.active(row.webReference())) throw new ApiException(401,"PLAY_SESSION_REVOKED");
        var game=games.webPublished(row.game());
        if(!game.releaseId().equals(row.release()) || (row.channel().equals("WEB") && !game.playable())) throw new ApiException(409,"GAME_RELEASE_CHANGED");
    }
    private Session heartbeat(PlaySessionRepository.Row row,long sequence,boolean paused) {
        Instant now=time.now();valid(row,now);limited(row.user(),"heartbeat",12);
        if(sequence==row.sequence()) return row.view();
        if(sequence!=row.sequence()+1) throw new ApiException(409,"HEARTBEAT_OUT_OF_ORDER");
        long elapsed=Duration.between(row.last(),now).toMillis();
        // Browser sleep/disconnect, hidden tabs and pause/resume never backfill offline time.
        if(elapsed<0 || elapsed>90000 || row.paused()) elapsed=0;
        repository.heartbeat(row,sequence,paused,elapsed,now);
        if(elapsed>0)awards.playtime(row.user(),row.game(),repository.seconds(row.user(),row.game()),now);
        return repository.get(row.id()).view();
    }
    @Transactional public Session webHeartbeat(AccountPrincipal actor,UUID id,String webSession,Heartbeat body) {return heartbeat(web(actor,id,webSession),body.sequence(),body.paused());}
    @Transactional public Session serverHeartbeat(String key,ServerHeartbeat body) {
        var row=server(key,body.sessionToken());
        if(row.channel().equals("WEB"))throw new ApiException(409,"WEB_SESSION_MANAGED");
        return heartbeat(row,body.sequence(),body.paused());
    }
    @Transactional public Award event(String key,Event body) {
        var row=server(key,body.sessionToken());Instant now=time.now();valid(row,now);
        if(row.paused() || row.last().plusSeconds(90).isBefore(now)) throw new ApiException(409,"PLAY_SESSION_INACTIVE");
        limited(row.user(),"event",120);return awards.event(row.user(),row.game(),body,now);
    }
    @Transactional public void end(AccountPrincipal actor,UUID id) {
        repository.lockPlayer(actor.id());var row=repository.get(id);
        if(!row.user().equals(actor.id())) throw new ApiException(404,"PLAY_SESSION_NOT_FOUND");
        repository.end(id,time.now());
    }
    @Transactional public void serverEnd(String key,String token) {var row=server(key,token);repository.end(row.id(),time.now());}
    @Transactional(readOnly=true) public List<Session> active(AccountPrincipal actor) {return repository.active(actor.id(),time.now()).stream().map(PlaySessionRepository.Row::view).toList();}
}
