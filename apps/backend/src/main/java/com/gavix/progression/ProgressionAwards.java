package com.gavix.progression;

import com.gavix.shared.ApiException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import static com.gavix.progression.ProgressionDtos.*;

/** Called only inside a transaction holding the player's row lock. Unique constraints are the final guard. */
@Service
class ProgressionAwards {
    private final JdbcTemplate db;
    private final CatalogRepository catalogs;
    ProgressionAwards(JdbcTemplate db,CatalogRepository catalogs) {this.db=db;this.catalogs=catalogs;}
    Award event(UUID user,UUID game,Event input,Instant now) {
        var catalog=catalogs.find(game).orElseThrow(()->new ApiException(409,"ACHIEVEMENTS_NOT_PUBLISHED"));
        if(catalog.published()==null || !catalog.enabled()) throw new ApiException(409,"ACHIEVEMENTS_NOT_PUBLISHED");
        var definition=catalogs.definitions(game).stream().filter(d->d.definition().key().equals(input.achievementKey())).findFirst().orElseThrow(()->new ApiException(404,"ACHIEVEMENT_NOT_FOUND"));
        if(definition.definition().rule()!=Rule.GAME_EVENT) throw new ApiException(422,"ACHIEVEMENT_PLATFORM_MANAGED");
        var previous=db.query("SELECT achievement_key,value FROM game_achievement_events WHERE game_id=? AND user_id=? AND event_id=?",(r,n)->Map.entry(r.getString(1),r.getLong(2)),game,user,input.eventId());
        boolean duplicate=!previous.isEmpty();
        if(duplicate && (!previous.getFirst().getKey().equals(input.achievementKey()) || previous.getFirst().getValue()!=input.value())) throw new ApiException(409,"EVENT_ID_CONFLICT");
        if(!duplicate) {
            db.update("INSERT INTO game_achievement_events(game_id,user_id,event_id,achievement_key,value,created_at) VALUES (?,?,?,?,?,?)",game,user,input.eventId(),input.achievementKey(),input.value(),Timestamp.from(now));
            apply(user,game,definition,input.value(),now);
        }
        return award(user,definition,duplicate);
    }
    void playtime(UUID user,UUID game,long seconds,Instant now) {
        var catalog=catalogs.find(game);
        if(catalog.isEmpty() || catalog.get().published()==null || !catalog.get().enabled())return;
        for(var d:catalogs.definitions(game)) if(d.definition().rule()==Rule.PLAYTIME) apply(user,game,d,seconds,now);
    }
    private void apply(UUID user,UUID game,CatalogRepository.AchievementRow row,long value,Instant now) {
        var d=row.definition();long bounded=Math.min(value,d.target());
        db.update("""
            INSERT INTO game_player_achievements(user_id,achievement_id,value,unlocked_at) VALUES (?,?,?,?)
            ON CONFLICT(user_id,achievement_id) DO UPDATE SET value=greatest(game_player_achievements.value,excluded.value),
                unlocked_at=coalesce(game_player_achievements.unlocked_at,excluded.unlocked_at)
            """,user,row.id(),bounded,bounded==d.target()?Timestamp.from(now):null);
        db.update("UPDATE game_player_stats SET updated_at=?,achievement_updated_at=? WHERE user_id=? AND game_id=?",Timestamp.from(now),Timestamp.from(now),user,game);
        if(Boolean.TRUE.equals(db.queryForObject("""
            SELECT NOT EXISTS(SELECT 1 FROM game_achievements a WHERE a.game_id=? AND NOT EXISTS(
                SELECT 1 FROM game_player_achievements p WHERE p.achievement_id=a.id AND p.user_id=? AND p.unlocked_at IS NOT NULL))
            """,Boolean.class,game,user))) {
            db.update("INSERT INTO game_completion_badges(id,user_id,game_id,earned_at) VALUES (?,?,?,?) ON CONFLICT(user_id,game_id) DO NOTHING",UUID.randomUUID(),user,game,Timestamp.from(now));
        }
    }
    private Award award(UUID user,CatalogRepository.AchievementRow row,boolean duplicate) {
        return db.query("SELECT value,unlocked_at FROM game_player_achievements WHERE user_id=? AND achievement_id=?",(r,n)->{
            Instant at=CatalogRepository.instant(r,"unlocked_at");var d=row.definition();
            return new Award(d.key(),r.getLong("value"),d.target(),at!=null,at,at==null?0:d.xp(),duplicate);
        },user,row.id()).getFirst();
    }
}
