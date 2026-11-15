package com.gavix.profiles;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.infrastructure.AuthRateLimiter;
import com.gavix.shared.ApiException;
import java.time.Duration;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import static com.gavix.profiles.ProfileDtos.*;

/** Shared access boundary for profile and existing community writes. Locks require a transaction. */
@Service
public class ProfileAccess {
    private final ProfileRepository profiles;
    private final JdbcTemplate db;
    private final AuthRateLimiter limiter;
    ProfileAccess(ProfileRepository profiles,JdbcTemplate db,AuthRateLimiter limiter) {
        this.profiles=profiles;this.db=db;this.limiter=limiter;
    }
    ProfileRepository.User user(UUID viewer,UUID id) {
        var user=profiles.users(List.of(id),viewer).get(id);
        if(user==null || !user.status().equals("ACTIVE") || (user.moderated() && !id.equals(viewer)))
            throw new ApiException(404,"PROFILE_NOT_FOUND");
        return user;
    }
    boolean permits(UUID viewer,ProfileRepository.User user,Visibility visibility) {
        if(user.id().equals(viewer)) return true;
        if(user.blocked() || user.moderated()) return false;
        return visibility==Visibility.PUBLIC || (visibility==Visibility.FRIENDS_ONLY && user.friend());
    }
    boolean visible(UUID viewer,ProfileRepository.User user,Section section) {
        return permits(viewer,user,user.profile()) && permits(viewer,user,user.sections().get(section));
    }
    ProfileRepository.User section(UUID viewer,UUID id,Section section) {
        var user=user(viewer,id);
        if(!visible(viewer,user,section)) throw new ApiException(403,"PROFILE_SECTION_PRIVATE");
        return user;
    }
    public void active(UUID actor) {
        if(!Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM users WHERE id=? AND status='ACTIVE')",Boolean.class,actor)))
            throw new ApiException(401,"AUTHENTICATION_REQUIRED");
    }
    public void writer(AccountPrincipal actor) {
        active(actor.id());
        if(!Boolean.TRUE.equals(db.queryForObject("SELECT email_verified_at IS NOT NULL FROM users WHERE id=?",Boolean.class,actor.id())))
            throw new ApiException(403,"VERIFIED_ACCOUNT_REQUIRED");
        if(limiter.acquire("community:"+actor.id(),20,Duration.ofMinutes(1))>0) throw new ApiException(429,"RATE_LIMITED");
    }
    public void lockPair(UUID actor,UUID other) {
        db.query("SELECT id FROM users WHERE id IN (?,?) ORDER BY id FOR UPDATE",(r,n)->r.getObject(1,UUID.class),actor,other);
        active(actor);
    }
    public void requireInteraction(UUID actor,UUID other) {
        var target=user(actor,other);
        if(target.blocked()) throw new ApiException(403,"INTERACTION_BLOCKED");
        var source=user(actor,actor);
        if(source.moderated()) throw new ApiException(403,"PROFILE_MODERATED");
    }
    public void lockEditable(UUID actor,long version) {
        db.query("SELECT id FROM users WHERE id=? FOR UPDATE",(r,n)->r.getObject(1,UUID.class),actor);
        active(actor);
        var user=user(actor,actor);
        if(user.moderated()) throw new ApiException(403,"PROFILE_MODERATED");
        if(user.version()!=version) throw new com.gavix.identity.api.AuthException(412,"PROFILE_VERSION_CONFLICT");
    }
    public record ProgressionPolicy(boolean progression,boolean playtime) {}
    public ProgressionPolicy progression(UUID viewer,UUID id) {
        var user=user(viewer,id);boolean outer=permits(viewer,user,user.profile());
        return new ProgressionPolicy(outer && permits(viewer,user,user.progression()),outer && permits(viewer,user,user.playtime()));
    }
    public static long version(String match) {
        if(match==null) throw new ApiException(428,"PROFILE_VERSION_REQUIRED");
        if(!match.matches("\"[0-9]{1,18}\"")) throw new ApiException(400,"INVALID_PROFILE_VERSION");
        return Long.parseLong(match.substring(1,match.length()-1));
    }
    static UUID viewer(AccountPrincipal actor) { return actor==null?null:actor.id(); }
}
