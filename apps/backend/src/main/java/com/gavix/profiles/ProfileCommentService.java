package com.gavix.profiles;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.gavix.profiles.ProfileDtos.*;

@Service
class ProfileCommentService {
    private final JdbcTemplate db;
    private final ProfileAccess access;
    private final PublicProfiles identities;
    private final ProfileNotifications notifications;
    ProfileCommentService(JdbcTemplate db,ProfileAccess access,PublicProfiles identities,ProfileNotifications notifications) {
        this.db=db;this.access=access;this.identities=identities;this.notifications=notifications;
    }
    @Transactional
    public Comment add(AccountPrincipal actor,UUID target,String body) {
        access.writer(actor);access.lockPair(actor.id(),target);access.requireInteraction(actor.id(),target);
        var user=access.section(actor.id(),target,Section.comments);
        if(user.comments()==CommentPermission.DISABLED || (user.comments()==CommentPermission.FRIENDS_ONLY && !user.friend() && !actor.id().equals(target)))
            throw new ApiException(403,"PROFILE_COMMENTS_DISABLED");
        UUID id=UUID.randomUUID();
        Instant at=db.queryForObject("INSERT INTO profile_comments(id,profile_id,author_id,body) VALUES (?,?,?,?) RETURNING created_at",(r,n)->r.getTimestamp(1).toInstant(),id,target,actor.id(),body.strip());
        notifications.add(target,actor.id(),"PROFILE_COMMENT",id);
        return new Comment(id,target,identities.project(actor.id(),actor.id()).identity(),body.strip(),at);
    }
    @Transactional
    public void remove(UUID actor,UUID id) {
        UUID owner=db.query("SELECT profile_id FROM profile_comments WHERE id=? AND (author_id=? OR profile_id=?)",(r,n)->r.getObject(1,UUID.class),id,actor,actor)
                .stream().findFirst().orElseThrow(()->new ApiException(404,"PROFILE_COMMENT_NOT_FOUND"));
        access.lockPair(actor,owner);
        db.update("UPDATE profile_comments SET hidden=true WHERE id=?",id);
        notifications.suppress("PROFILE_COMMENT",id);
    }
}
