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
        repo.db.update("INSERT INTO game_library(user_id,game_id,title,platform) VALUES (?,?,?,?) ON CONFLICT(user_id,game_id) DO NOTHING",actor.id(),game,release.title(),release.platform());
    }
    void unsave(AccountPrincipal actor,UUID game) { repo.db.update("DELETE FROM game_library WHERE user_id=? AND game_id=?",actor.id(),game); }
    State state(AccountPrincipal actor,UUID game) {
        var detail=games.get(game);
        return new State(repo.exists("SELECT 1 FROM game_library WHERE user_id=? AND game_id=?",actor.id(),game),
                repo.exists("SELECT 1 FROM developer_follows WHERE user_id=? AND developer_id=?",actor.id(),detail.creator().id()),repo.mine(game,actor.id()));
    }
    Summary summary(UUID game) { games.get(game); return repo.summary(game); }
    Page<Entry> entries(UUID game,String kind,int page) { games.get(game); return repo.entries(game,kind,page); }
    void review(AccountPrincipal actor,UUID game,ReviewInput input) {
        writer(actor); var detail=games.get(game);
        if(detail.creator().id().equals(actor.id())) throw new ApiException(403,"SELF_REVIEW_DENIED");
        // Moderation is sticky: an edit cannot republish a hidden review.
        int changed=repo.db.update("""
            INSERT INTO game_reviews(id,game_id,author_id,rating,body) VALUES (?,?,?,?,?)
            ON CONFLICT(game_id,author_id) DO UPDATE SET rating=excluded.rating,body=excluded.body,updated_at=now()
            WHERE NOT game_reviews.hidden
            """,UUID.randomUUID(),game,actor.id(),input.rating(),input.body().strip());
        if(changed==0) throw new ApiException(409,"CONTENT_HIDDEN");
    }
    void comment(AccountPrincipal actor,UUID game,CommentInput input) {
        writer(actor); games.get(game);
        repo.db.update("INSERT INTO game_comments(id,game_id,author_id,body) VALUES (?,?,?,?)",UUID.randomUUID(),game,actor.id(),input.body().strip());
    }
    void remove(AccountPrincipal actor,String kind,UUID id) {
        // Soft removal keeps reports/audit and prevents reposting a moderated review.
        int changed=repo.db.update("UPDATE "+repo.table(kind)+" SET hidden=true WHERE id=? AND author_id=?",id,actor.id());
        if(changed==0) throw new ApiException(404,"CONTENT_NOT_FOUND");
    }
    void follow(AccountPrincipal actor,UUID developer) {
        writer(actor); games.creator(developer);
        if(actor.id().equals(developer)) throw new ApiException(422,"SELF_FOLLOW_DENIED");
        repo.db.update("INSERT INTO developer_follows(user_id,developer_id) VALUES (?,?) ON CONFLICT DO NOTHING",actor.id(),developer);
    }
    void unfollow(AccountPrincipal actor,UUID developer) { repo.db.update("DELETE FROM developer_follows WHERE user_id=? AND developer_id=?",actor.id(),developer); }
    Page<Follow> following(AccountPrincipal actor,int page) {
        return CommunityRepository.page(repo.db.query("""
            SELECT u.id,u.handle,u.display_name,u.bio,f.created_at FROM developer_follows f JOIN users u ON u.id=f.developer_id
            WHERE f.user_id=? AND u.status='ACTIVE' ORDER BY f.created_at DESC,u.id LIMIT 21 OFFSET ?
            """,(r,n)->new Follow(new PublicGames.Creator(r.getObject("id",UUID.class),r.getString("handle"),r.getString("display_name"),r.getString("bio")),r.getTimestamp("created_at").toInstant()),actor.id(),CommunityRepository.offset(page)),page);
    }
    void report(AccountPrincipal actor,ReportInput input) {
        writer(actor);
        var ids=repo.db.query("SELECT game_id FROM "+repo.table(input.kind())+" WHERE id=? AND NOT hidden",(r,n)->r.getObject(1,UUID.class),input.targetId());
        if(ids.isEmpty()) throw new ApiException(404,"CONTENT_NOT_FOUND");
        games.get(ids.getFirst());
        repo.db.update("INSERT INTO community_reports(id,reporter_id,kind,target_id,reason) VALUES (?,?,?,?,?) ON CONFLICT DO NOTHING",UUID.randomUUID(),actor.id(),input.kind(),input.targetId(),input.reason().strip());
    }
    Page<Report> reports(int page) { return repo.reports(page); }
    @Transactional
    public void resolve(AccountPrincipal actor,UUID id,boolean hide) {
        var reports=repo.db.query("SELECT kind,target_id FROM community_reports WHERE id=? AND resolved_at IS NULL FOR UPDATE",(r,n)->new Object[]{r.getString(1),r.getObject(2,UUID.class)},id);
        if(reports.isEmpty()) throw new ApiException(404,"REPORT_NOT_FOUND");
        var report=reports.getFirst();
        if(hide) repo.db.update("UPDATE "+repo.table((String)report[0])+" SET hidden=true WHERE id=?",report[1]);
        repo.db.update("UPDATE community_reports SET resolved_at=now(),resolved_by=? WHERE kind=? AND target_id=? AND resolved_at IS NULL",actor.id(),report[0],report[1]);
    }
}
