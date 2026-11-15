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
class ProgressionCatalogService {
    private final CatalogRepository repository;
    private final ProgressionGames games;
    private final AuthRateLimiter limiter;
    private final ProgressionTime time;
    ProgressionCatalogService(CatalogRepository repository,ProgressionGames games,AuthRateLimiter limiter,ProgressionTime time) {
        this.repository=repository;this.games=games;this.limiter=limiter;this.time=time;
    }
    @Transactional(readOnly=true) public Catalog get(AccountPrincipal actor,UUID game) {
        games.webCreator(actor,game);
        return view(game,repository.find(game).orElse(new CatalogRepository.Row(game,0,null,true,null,null)));
    }
    Catalog view(UUID game,CatalogRepository.Row row) {return new Catalog(game,row.version(),row.published(),row.enabled(),row.keyId()!=null,row.keyCreated(),repository.definitions(game).stream().map(CatalogRepository.AchievementRow::definition).toList());}
    CatalogRepository.Row edit(AccountPrincipal actor,UUID game,long version) {
        games.webCreator(actor,game);repository.ensure(game);var row=repository.lock(game);
        if(row.version()!=version) throw new ApiException(412,"CATALOG_VERSION_CONFLICT");
        return row;
    }
    @Transactional public Catalog save(AccountPrincipal actor,UUID game,long version,CatalogInput input) {
        var row=edit(actor,game,version);
        if(row.published()!=null) throw new ApiException(409,"ACHIEVEMENT_CATALOG_IMMUTABLE");
        var entries=input.achievements();
        if(entries.stream().map(Definition::key).distinct().count()!=entries.size() || entries.stream().anyMatch(d->d.xp()%5!=0)
                || entries.stream().mapToInt(Definition::xp).sum()>1000) throw new ApiException(422,"INVALID_ACHIEVEMENT_CATALOG");
        repository.replace(game,entries);return view(game,repository.find(game).orElseThrow());
    }
    @Transactional public Catalog publish(AccountPrincipal actor,UUID game,long version) {
        var row=edit(actor,game,version);games.webPublished(game);
        if(row.published()==null) {
            if(repository.definitions(game).stream().mapToInt(d->d.definition().xp()).sum()!=1000) throw new ApiException(422,"CATALOG_REQUIRES_1000_XP");
            repository.publish(game,time.now());
        }
        return view(game,repository.find(game).orElseThrow());
    }
    @Transactional public Catalog enabled(AccountPrincipal actor,UUID game,long version,boolean enabled) {
        edit(actor,game,version);repository.enabled(game,enabled);return view(game,repository.find(game).orElseThrow());
    }
    @Transactional public ServerKey rotate(AccountPrincipal actor,UUID game,long version) {
        edit(actor,game,version);
        if(limiter.acquire("progression-key:"+actor.id(),10,Duration.ofMinutes(1))>0) throw new ApiException(429,"RATE_LIMITED");
        UUID id=UUID.randomUUID();String secret="gvx_"+ProgressionSecrets.create();Instant now=time.now();
        repository.key(game,id,ProgressionSecrets.hash(secret),now);return new ServerKey(id,secret,now);
    }
    @Transactional public void revoke(AccountPrincipal actor,UUID game,long version) {
        // Withdrawal remains available for credentials created before PC tracking was deferred.
        games.creator(actor,game);repository.ensure(game);
        if(repository.lock(game).version()!=version) throw new ApiException(412,"CATALOG_VERSION_CONFLICT");
        repository.key(game,null,null,null);
    }
    CatalogRepository.Row authenticate(String bearer) {
        if(bearer==null || !bearer.matches("Bearer gvx_[A-Za-z0-9_-]{43}")) throw new ApiException(401,"INVALID_GAME_SERVER_KEY");
        var row=repository.server(ProgressionSecrets.hash(bearer.substring(7))).orElseThrow(()->new ApiException(401,"INVALID_GAME_SERVER_KEY"));
        if(!row.enabled()) throw new ApiException(403,"PROGRESSION_DISABLED");
        games.webPublished(row.game());
        games.serverOwner(row.game());
        if(limiter.acquire("game-server:"+row.keyId(),600,Duration.ofMinutes(1))>0) throw new ApiException(429,"RATE_LIMITED");
        return row;
    }
    static long version(String match) {
        if(match==null) throw new ApiException(428,"CATALOG_VERSION_REQUIRED");
        if(!match.matches("\"[0-9]{1,18}\"")) throw new ApiException(400,"INVALID_CATALOG_VERSION");
        return Long.parseLong(match.substring(1,match.length()-1));
    }
}
