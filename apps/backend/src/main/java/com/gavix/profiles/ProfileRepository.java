package com.gavix.profiles;

import java.sql.*;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.*;
import org.springframework.stereotype.Repository;
import static com.gavix.profiles.ProfileDtos.*;

@Repository
class ProfileRepository {
    private final JdbcTemplate db;
    private final NamedParameterJdbcTemplate named;
    ProfileRepository(JdbcTemplate db) { this.db=db; this.named=new NamedParameterJdbcTemplate(db); }
    record User(UUID id,String handle,String name,String bio,Instant createdAt,String status,long version,
            Visibility profile,Map<Section,Visibility> sections,CommentPermission comments,boolean moderated,
            UUID avatar,UUID banner,boolean friend,boolean blocked,Visibility progression,Visibility playtime,UUID featuredBadge) {
        Identity identity() { return new Identity(id,handle,name,url(avatar)); }
        static String url(UUID id) { return id==null?null:"/api/v1/profile-media/"+id; }
    }
    Map<UUID,User> users(Collection<UUID> ids,UUID viewer) {
        if(ids.isEmpty()) return Map.of();
        var params=new MapSqlParameterSource("ids",ids).addValue("viewer",viewer,Types.OTHER);
        var rows=named.query("""
                SELECT u.id,u.handle,u.display_name,u.bio,u.created_at,u.status,u.lock_version,
                    coalesce(s.profile_visibility,'PUBLIC') AS profile_visibility,
                    coalesce(s.library_visibility,'PRIVATE') AS library_visibility,
                    coalesce(s.reviews_visibility,'PRIVATE') AS reviews_visibility,
                    coalesce(s.friends_visibility,'PRIVATE') AS friends_visibility,
                    coalesce(s.followers_visibility,'PRIVATE') AS followers_visibility,
                    coalesce(s.following_visibility,'PRIVATE') AS following_visibility,
                    coalesce(s.activity_visibility,'PRIVATE') AS activity_visibility,
                    coalesce(s.comments_visibility,'FRIENDS_ONLY') AS comments_visibility,
                    coalesce(s.comment_permission,'FRIENDS_ONLY') AS comment_permission,
                    coalesce(s.progression_visibility,'PRIVATE') AS progression_visibility,
                    coalesce(s.playtime_visibility,'PRIVATE') AS playtime_visibility,s.featured_badge_id,
                    s.moderated_at IS NOT NULL AS moderated,a.id AS avatar,b.id AS banner,
                    EXISTS(SELECT 1 FROM profile_friendships f
                        WHERE (f.user_low=u.id AND f.user_high=:viewer) OR (f.user_high=u.id AND f.user_low=:viewer)) AS friend,
                    EXISTS(SELECT 1 FROM profile_blocks x
                        WHERE (x.blocker_id=u.id AND x.blocked_id=:viewer) OR (x.blocked_id=u.id AND x.blocker_id=:viewer)) AS blocked
                FROM users u LEFT JOIN profile_settings s ON s.user_id=u.id
                LEFT JOIN profile_media a ON a.user_id=u.id AND a.slot='avatar'
                LEFT JOIN profile_media b ON b.user_id=u.id AND b.slot='banner'
                WHERE u.id IN (:ids)
                """,params,(r,n)->map(r));
        Map<UUID,User> result=new HashMap<>(); rows.forEach(u->result.put(u.id(),u)); return result;
    }
    private User map(ResultSet r) throws SQLException {
        Map<Section,Visibility> visibility=new EnumMap<>(Section.class);
        for(var section:Section.values()) visibility.put(section, section==Section.games?Visibility.PUBLIC:Visibility.valueOf(r.getString(section+"_visibility")));
        return new User(r.getObject("id",UUID.class),r.getString("handle"),r.getString("display_name"),r.getString("bio"),
                r.getTimestamp("created_at").toInstant(),r.getString("status"),r.getLong("lock_version"),
                Visibility.valueOf(r.getString("profile_visibility")),visibility,CommentPermission.valueOf(r.getString("comment_permission")),
                r.getBoolean("moderated"),r.getObject("avatar",UUID.class),r.getObject("banner",UUID.class),r.getBoolean("friend"),r.getBoolean("blocked"),
                Visibility.valueOf(r.getString("progression_visibility")),Visibility.valueOf(r.getString("playtime_visibility")),r.getObject("featured_badge_id",UUID.class));
    }
    UUID byHandle(String handle) {
        return db.query("SELECT id FROM users WHERE handle=?",(r,n)->r.getObject(1,UUID.class),handle).stream().findFirst().orElse(null);
    }
    List<UUID> featured(UUID user) {
        return db.query("SELECT game_id FROM profile_featured_games WHERE user_id=? ORDER BY position",(r,n)->r.getObject(1,UUID.class),user);
    }
    void ensure(UUID user) { db.update("INSERT INTO profile_settings(user_id) VALUES (?) ON CONFLICT DO NOTHING",user); }
    void save(UUID user,EditSettings edit) {
        ensure(user);
        db.update("""
                UPDATE profile_settings SET profile_visibility=coalesce(?,profile_visibility),
                    library_visibility=coalesce(?,library_visibility),reviews_visibility=coalesce(?,reviews_visibility),
                    friends_visibility=coalesce(?,friends_visibility),followers_visibility=coalesce(?,followers_visibility),
                    following_visibility=coalesce(?,following_visibility),activity_visibility=coalesce(?,activity_visibility),
                    comments_visibility=coalesce(?,comments_visibility),comment_permission=coalesce(?,comment_permission),
                    progression_visibility=coalesce(?,progression_visibility),playtime_visibility=coalesce(?,playtime_visibility)
                WHERE user_id=?
                """,name(edit.profileVisibility()),name(edit.libraryVisibility()),name(edit.reviewsVisibility()),
                name(edit.friendsVisibility()),name(edit.followersVisibility()),name(edit.followingVisibility()),
                name(edit.activityVisibility()),name(edit.commentsVisibility()),name(edit.commentPermission()),name(edit.progressionVisibility),name(edit.playtimeVisibility),user);
        if(edit.featuredGameIds()!=null) {
            db.update("DELETE FROM profile_featured_games WHERE user_id=?",user);
            int position=0;
            for(UUID game:edit.featuredGameIds()) db.update("INSERT INTO profile_featured_games(user_id,game_id,position) VALUES (?,?,?)",user,game,position++);
        }
        bump(user);
    }
    void bump(UUID user) { db.update("UPDATE users SET lock_version=lock_version+1,updated_at=now() WHERE id=?",user); }
    private static String name(Enum<?> value) { return value==null?null:value.name(); }
}
