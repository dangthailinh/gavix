package com.gavix.community;

import com.gavix.games.PublicGames;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.infrastructure.AccountRepository;
import com.gavix.identity.infrastructure.AuthRateLimiter;
import com.gavix.shared.ApiException;
import java.time.Duration;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.gavix.community.CommunityDtos.*;

@Service
class CommunityService {
    private final CommunityRepository repo;
    private final PublicGames games;
    private final AccountRepository accounts;
    private final AuthRateLimiter limiter;
    CommunityService(CommunityRepository repo,PublicGames games,AccountRepository accounts,AuthRateLimiter limiter) {
        this.repo=repo; this.games=games; this.accounts=accounts; this.limiter=limiter;
    }
    private void writer(AccountPrincipal actor) {
        var user=accounts.byId(actor.id()).orElseThrow(()->new ApiException(401,"AUTHENTICATION_REQUIRED"));
        if(!user.active()||!user.emailVerified()) throw new ApiException(403,"VERIFIED_ACCOUNT_REQUIRED");
        if(limiter.acquire("community:"+actor.id(),20,Duration.ofMinutes(1))>0) throw new ApiException(429,"RATE_LIMITED");
    }
    Page<LibraryItem> library(AccountPrincipal actor,int page) { return repo.library(actor.id(),page); }
    void save(AccountPrincipal actor,UUID game) {
        var release=games.get(game).release();
        repo.save(actor.id(),game,release.title(),release.platform());
    }
    void unsave(AccountPrincipal actor,UUID game) { repo.unsave(actor.id(),game); }
    State state(AccountPrincipal actor,UUID game) { return repo.state(actor.id(),game,games.get(game).creator().id()); }
    Summary summary(UUID game) { games.get(game); return repo.summary(game); }
    Page<Entry> entries(UUID game,String kind,int page) { games.get(game); return repo.entries(game,kind,page); }
    void review(AccountPrincipal actor,UUID game,ReviewInput input) {
        writer(actor);
        if(games.get(game).creator().id().equals(actor.id())) throw new ApiException(403,"SELF_REVIEW_DENIED");
        // Moderation is sticky: an edit cannot republish a hidden review.
        if(!repo.review(actor.id(),game,input)) throw new ApiException(409,"CONTENT_HIDDEN");
    }
    void comment(AccountPrincipal actor,UUID game,CommentInput input) {
        writer(actor); games.get(game); repo.comment(actor.id(),game,input.body());
    }
    void remove(AccountPrincipal actor,String kind,UUID id) {
        if(!repo.remove(actor.id(),kind,id)) throw new ApiException(404,"CONTENT_NOT_FOUND");
    }
    void follow(AccountPrincipal actor,UUID developer) {
        writer(actor); games.creator(developer);
        if(actor.id().equals(developer)) throw new ApiException(422,"SELF_FOLLOW_DENIED");
        repo.follow(actor.id(),developer);
    }
    void unfollow(AccountPrincipal actor,UUID developer) { repo.unfollow(actor.id(),developer); }
    Page<Follow> following(AccountPrincipal actor,int page) { return repo.following(actor.id(),page); }
    void report(AccountPrincipal actor,ReportInput input) {
        writer(actor); games.get(repo.reportedGame(input.kind(),input.targetId())); repo.report(actor.id(),input);
    }
    Page<Report> reports(int page) { return repo.reports(page); }
    @Transactional
    public void resolve(AccountPrincipal actor,UUID id,boolean hide) { repo.resolve(actor.id(),id,hide); }
}
