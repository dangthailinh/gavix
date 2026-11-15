package com.gavix.progression;

import com.gavix.games.ProgressionGames;
import com.gavix.profiles.ProfileAccess;
import com.gavix.shared.ApiException;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import static com.gavix.progression.ProgressionDtos.*;

@Service
@Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
public class ProgressionReadService {
    private final ProgressionQueries queries;
    private final ProfileAccess access;
    private final ProgressionGames games;
    private final ProgressionTime time;
    ProgressionReadService(ProgressionQueries queries,ProfileAccess access,ProgressionGames games,ProgressionTime time) {this.queries=queries;this.access=access;this.games=games;this.time=time;}
    public Summary profileSummary(UUID viewer,UUID user) {
        var policy=access.progression(viewer,user);
        if(!policy.progression() && !policy.playtime())return null;
        var t=queries.totals(user,time.now());int level=(int)Math.min(Integer.MAX_VALUE,t.xp()/1000+1);
        return new Summary(policy.progression()?t.xp():null,policy.progression()?level:null,policy.progression()?(long)(level-1)*1000:null,
            policy.progression()?(long)level*1000:null,policy.progression()?t.unlocked():null,policy.progression()?t.badges():null,
            policy.playtime()?t.played():null,policy.playtime()?t.recent():null,policy.playtime()?t.last():null,
            policy.progression()?queries.featured(user):null,policy.progression(),policy.playtime());
    }
    public Summary summary(UUID viewer,UUID user) {var result=profileSummary(viewer,user);if(result==null)throw new ApiException(403,"PROFILE_SECTION_PRIVATE");return result;}
    public Page<GameProgress> games(UUID viewer,UUID user,String cursor,int limit) {
        var p=access.progression(viewer,user);
        if(!p.progression() && !p.playtime())throw new ApiException(403,"PROFILE_SECTION_PRIVATE");
        return queries.games(user,p.progression(),p.playtime(),ProgressionCursor.parse(cursor,limit),time.now());
    }
    public List<Achievement> achievements(UUID viewer,UUID user,UUID game) {
        if(!access.progression(viewer,user).progression())throw new ApiException(403,"PROFILE_SECTION_PRIVATE");
        games.webPublished(game);return queries.achievements(user,game);
    }
    public List<Achievement> catalog(UUID game) {games.webPublished(game);return queries.achievements(null,game);}
    public Page<Badge> badges(UUID viewer,UUID user,String cursor,int limit) {
        if(!access.progression(viewer,user).progression())throw new ApiException(403,"PROFILE_SECTION_PRIVATE");
        return queries.badges(user,ProgressionCursor.parse(cursor,limit));
    }
    @Transactional(readOnly=false,isolation=Isolation.DEFAULT) public ShowcaseResult feature(UUID user,UUID badge,long version) {
        access.lockEditable(user,version);
        if(badge!=null && !queries.earned(user,badge))throw new ApiException(422,"BADGE_NOT_EARNED");
        return new ShowcaseResult(badge,queries.feature(user,badge));
    }
}
