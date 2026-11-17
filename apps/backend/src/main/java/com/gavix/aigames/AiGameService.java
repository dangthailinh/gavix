package com.gavix.aigames;

import com.gavix.identity.AuthProperties;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.infrastructure.AccountRepository;
import com.gavix.shared.ApiException;
import java.net.URI;
import java.time.Instant;
import java.util.*;
import org.springframework.stereotype.Service;

@Service
class AiGameService {
    private final AiGameRepository repo;private final AiGameConfiguration config;private final AccountRepository accounts;private final String platform;
    AiGameService(AiGameRepository repo,AiGameConfiguration config,AccountRepository accounts,AuthProperties auth) {
        this.repo=repo;this.config=config;this.accounts=accounts;this.platform=URI.create(auth.origin()).getHost();
    }
    void admin(AccountPrincipal actor) {
        config.requireEnabled();
        if(actor==null)throw new ApiException(401,"AUTHENTICATION_REQUIRED");
        var account=accounts.byId(actor.id()).orElseThrow(()->new ApiException(403,"ACCESS_DENIED"));
        if(!account.active() || !account.emailVerified() || !account.roles().contains("ADMIN") || account.authVersion()!=actor.authVersion())throw new ApiException(403,"ACCESS_DENIED");
    }
    AiGameDtos.Page list(boolean admin,String q,String genre,String model,String source,String state,int page) {
        config.requireEnabled();return repo.page(admin,q,genre,model,source,admin?state:"",page);
    }
    AiGameDtos.Game get(UUID id,boolean admin) {
        config.requireEnabled();var game=repo.get(id);
        if(!admin && !game.visibility().equals("PUBLISHED"))throw new ApiException(404,"AI_GAME_NOT_FOUND");return game;
    }
    AiGameDtos.Policy policy(UUID id,boolean admin) {
        var game=get(id,admin);
        if(!Set.of("VERIFIED","CANDIDATE").contains(game.embedStatus())
                || Set.of("LOGIN","PAID").contains(game.accessStatus()) || game.embedOrigins().isEmpty())throw new ApiException(409,"AI_GAME_EMBED_UNAVAILABLE");
        for(String origin:game.embedOrigins()) {
            var uri=AiGameUrls.checked(origin);
            if(!origin.equals(AiGameUrls.origin(origin)) || !AiGameEmbedCheck.externalHost(uri.getHost(),platform))throw new ApiException(409,"AI_GAME_EMBED_UNAVAILABLE");
        }
        String target=game.embedUrl()==null?game.playUrl():game.embedUrl();
        if(!game.embedOrigins().contains(AiGameUrls.origin(target)))throw new ApiException(409,"AI_GAME_EMBED_UNAVAILABLE");
        return new AiGameDtos.Policy(game.embedOrigins(),target,game.version());
    }
    AiGameDtos.Job start(AccountPrincipal actor,AiGameDtos.Import body) {
        admin(actor);if(!config.runsJobs())throw new ApiException(503,"AI_IMPORT_WORKER_DISABLED");
        if(body==null || body.source()==null || !Set.of("TRYAIGAME","AI8GAMES").contains(body.source()))throw new ApiException(422,"INVALID_REQUEST");
        return repo.transaction(()->{lockAdmin(actor);return repo.start(body.source(),actor.id());});
    }
    AiGameDtos.Job recheck(AccountPrincipal actor,UUID id,long version) {
        admin(actor);if(!config.runsJobs())throw new ApiException(503,"AI_IMPORT_WORKER_DISABLED");
        return repo.transaction(()->{lockAdmin(actor);return repo.recheck(id,actor.id(),version);});
    }
    AiGameDtos.Game edit(AccountPrincipal actor,UUID id,long version,AiGameDtos.Edit edit) {
        admin(actor);
        if(edit==null || edit.title()==null || edit.title().isBlank() || edit.title().length()>200 || edit.description()==null || edit.description().length()>2000
                || edit.genres()==null || edit.genres().size()>20 || edit.genres().stream().anyMatch(v->v==null || v.isBlank() || v.length()>80))throw new ApiException(422,"INVALID_REQUEST");
        return repo.transaction(()->{
            lockAdmin(actor);repo.lock(id,version);
            repo.edit(id,edit);
            repo.audit(id,actor.id(),"METADATA_EDITED","");return repo.get(id);
        });
    }
    AiGameDtos.Game publish(AccountPrincipal actor,UUID id,long version,AiGameDtos.Decision decision) {
        admin(actor);
        return repo.transaction(()->{
            lockAdmin(actor);var game=repo.lock(id,version);
            if(decision==null || !game.playUrl().equals(decision.testedUrl())
                    || decision.note()==null || decision.note().strip().length()<5 || decision.note().length()>1000)
                throw new ApiException(422,"AI_GAME_PLAY_CONFIRMATION_REQUIRED");
            if(decision.playedSuccessfully()) {
                policy(id,true);
                if(game.checkedAt()==null || game.checkedAt().isBefore(Instant.now().minusSeconds(86400)))throw new ApiException(409,"AI_GAME_CHECK_EXPIRED");
                repo.publish(id);
            } else repo.publishWithoutReview(id);
            repo.audit(id,actor.id(),decision.playedSuccessfully()?"PUBLISHED":"PUBLISHED_WITHOUT_REVIEW",decision.note().strip());return repo.get(id);
        });
    }
    AiGameDtos.Game hide(AccountPrincipal actor,UUID id,long version) {
        admin(actor);return repo.transaction(()->{lockAdmin(actor);repo.lock(id,version);
            repo.hide(id);
            repo.audit(id,actor.id(),"HIDDEN","");return repo.get(id);
        });
    }
    static long version(String match) {
        if(match==null)throw new ApiException(428,"AI_GAME_VERSION_REQUIRED");
        if(!match.matches("\"[0-9]{1,18}\""))throw new ApiException(400,"INVALID_REQUEST");return Long.parseLong(match.substring(1,match.length()-1));
    }
    private void lockAdmin(AccountPrincipal actor) {
        accounts.lock(actor.id()).orElseThrow(()->new ApiException(403,"ACCESS_DENIED"));
        admin(actor);
    }
}
