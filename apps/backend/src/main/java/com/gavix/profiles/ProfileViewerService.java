package com.gavix.profiles;

import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import static com.gavix.profiles.ProfileDtos.*;

/** Viewer-specific actions, computed inside the profile read snapshot. Never exposes target account data. */
@Service
class ProfileViewerService {
    private final JdbcTemplate db;
    private final ProfileAccess access;
    ProfileViewerService(JdbcTemplate db, ProfileAccess access) { this.db=db; this.access=access; }

    Viewer view(UUID viewer, ProfileRepository.User target) {
        if (viewer==null) return new Viewer(false,false,false,false,false,false,false,false,Relationship.NONE,null);
        var actor=access.user(viewer,viewer);
        boolean owner=viewer.equals(target.id());
        boolean verified=Boolean.TRUE.equals(db.queryForObject(
                "SELECT email_verified_at IS NOT NULL FROM users WHERE id=?",Boolean.class,viewer));
        boolean interact=verified && !actor.moderated() && !target.moderated() && !target.blocked();
        boolean blockedByMe=Boolean.TRUE.equals(db.queryForObject(
                "SELECT EXISTS(SELECT 1 FROM profile_blocks WHERE blocker_id=? AND blocked_id=?)",Boolean.class,viewer,target.id()));
        boolean following=Boolean.TRUE.equals(db.queryForObject(
                "SELECT EXISTS(SELECT 1 FROM developer_follows WHERE user_id=? AND developer_id=?)",Boolean.class,viewer,target.id()));
        boolean developer=Boolean.TRUE.equals(db.queryForObject("""
                SELECT EXISTS(SELECT 1 FROM games g JOIN game_releases r ON r.id=g.current_release_id
                WHERE g.owner_id=? AND r.state='PUBLISHED')
                """,Boolean.class,target.id()));
        record Pending(UUID id,UUID sender) {}
        var pending=db.query("""
                SELECT id,sender_id FROM profile_friend_requests WHERE state='PENDING'
                AND user_low=least(?::uuid,?::uuid) AND user_high=greatest(?::uuid,?::uuid)
                """,(r,n)->new Pending(r.getObject(1,UUID.class),r.getObject(2,UUID.class)),viewer,target.id(),viewer,target.id());
        Relationship relationship=target.friend()?Relationship.FRIENDS:pending.isEmpty()?Relationship.NONE:
                pending.getFirst().sender().equals(viewer)?Relationship.OUTGOING:Relationship.INCOMING;
        boolean comment=interact && access.visible(viewer,target,Section.comments) &&
                target.comments()!=CommentPermission.DISABLED &&
                (target.comments()==CommentPermission.VERIFIED_USERS || owner || target.friend());
        return new Viewer(owner,owner&&!actor.moderated(),interact,comment,
                interact&&!owner&&developer,following,blockedByMe,target.blocked(),relationship,
                pending.isEmpty()?null:pending.getFirst().id());
    }
}
