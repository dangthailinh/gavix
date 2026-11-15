package com.gavix.profiles;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import static com.gavix.profiles.ProfileDtos.*;

@Service
class ProfileSocialService {
    private final JdbcTemplate db;
    private final ProfileAccess access;
    private final ProfileQueries queries;
    private final PublicProfiles identities;
    private final ProfileNotifications notifications;
    ProfileSocialService(JdbcTemplate db,ProfileAccess access,ProfileQueries queries,PublicProfiles identities,ProfileNotifications notifications) {
        this.db=db;this.access=access;this.queries=queries;this.identities=identities;this.notifications=notifications;
    }
    private record Request(UUID id,UUID sender,UUID recipient,String state,Instant at) {}
    private Request map(ResultSet r,int n) throws SQLException {
        return new Request(r.getObject("id",UUID.class),r.getObject("sender_id",UUID.class),r.getObject("recipient_id",UUID.class),r.getString("state"),r.getTimestamp("created_at").toInstant());
    }
    private Request request(UUID id) {
        return db.query("SELECT * FROM profile_friend_requests WHERE id=?",this::map,id).stream().findFirst().orElseThrow(()->new ApiException(404,"FRIEND_REQUEST_NOT_FOUND"));
    }
    private FriendRequest view(Request r,UUID actor) {
        var users=identities.project(List.of(r.sender(),r.recipient()),actor);
        return new FriendRequest(r.id(),users.get(r.sender()).identity(),users.get(r.recipient()).identity(),r.state(),r.at());
    }
    @Transactional
    public FriendRequest invite(AccountPrincipal actor,UUID target) {
        if(actor.id().equals(target)) throw new ApiException(422,"SELF_FRIEND_DENIED");
        access.writer(actor);access.lockPair(actor.id(),target);access.requireInteraction(actor.id(),target);
        var pending=db.query("SELECT * FROM profile_friend_requests WHERE user_low=least(?::uuid,?::uuid) AND user_high=greatest(?::uuid,?::uuid) AND state='PENDING'",this::map,actor.id(),target,actor.id(),target);
        if(!pending.isEmpty()) {
            if(!pending.getFirst().sender().equals(actor.id())) throw new ApiException(409,"INCOMING_FRIEND_REQUEST_EXISTS");
            return view(pending.getFirst(),actor.id());
        }
        if(Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM profile_friendships WHERE user_low=least(?::uuid,?::uuid) AND user_high=greatest(?::uuid,?::uuid))",Boolean.class,actor.id(),target,actor.id(),target)))
            throw new ApiException(409,"ALREADY_FRIENDS");
        UUID id=UUID.randomUUID();
        db.update("INSERT INTO profile_friend_requests(id,sender_id,recipient_id) VALUES (?,?,?)",id,actor.id(),target);
        notifications.add(target,actor.id(),"FRIEND_REQUEST",id);
        return view(request(id),actor.id());
    }
    @Transactional
    public void resolve(AccountPrincipal actor,UUID id,String next) {
        var initial=request(id);
        boolean cancel=next.equals("CANCELLED");
        if(!(cancel?initial.sender():initial.recipient()).equals(actor.id())) throw new ApiException(404,"FRIEND_REQUEST_NOT_FOUND");
        UUID other=cancel?initial.recipient():initial.sender();
        if(next.equals("ACCEPTED")) access.writer(actor);
        access.lockPair(actor.id(),other);
        var current=request(id);
        if(current.state().equals(next)) return;
        if(!current.state().equals("PENDING")) throw new ApiException(409,"FRIEND_REQUEST_RESOLVED");
        if(next.equals("ACCEPTED")) {
            access.requireInteraction(actor.id(),other);
            db.update("INSERT INTO profile_friendships(user_low,user_high) VALUES (least(?::uuid,?::uuid),greatest(?::uuid,?::uuid)) ON CONFLICT DO NOTHING",actor.id(),other,actor.id(),other);
            notifications.add(other,actor.id(),"FRIEND_ACCEPTED",id);
        }
        db.update("UPDATE profile_friend_requests SET state=?,resolved_at=now() WHERE id=?",next,id);
        notifications.suppress("FRIEND_REQUEST",id);
    }
    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public Page<FriendRequest> requests(UUID actor,String direction,String cursor,int limit) {
        if(!Set.of("incoming","outgoing").contains(direction)) throw new ApiException(422,"INVALID_DIRECTION");
        String owner=direction.equals("incoming")?"recipient_id":"sender_id",other=direction.equals("incoming")?"sender_id":"recipient_id";
        var page=ProfileCursor.parse(cursor,limit);
        var rows=queries.rows("SELECT q.*,q.created_at AS at,'' AS cursor_kind FROM profile_friend_requests q WHERE q."+owner+"=:viewer AND q.state='PENDING' AND "+ProfileQueries.visiblePerson("q."+other),new MapSqlParameterSource("viewer",actor),page,this::map);
        var users=identities.project(rows.stream().flatMap(r->java.util.stream.Stream.of(r.value().sender(),r.value().recipient())).toList(),actor);
        return page.page(rows.stream().map(r->{var q=r.value();return new ProfileCursor.Row<>(new FriendRequest(q.id(),users.get(q.sender()).identity(),users.get(q.recipient()).identity(),q.state(),q.at()),r.at(),r.id(),r.kind());}).toList());
    }
    @Transactional
    public void unfriend(UUID actor,UUID target) {access.lockPair(actor,target);removeFriend(actor,target);}
    private void removeFriend(UUID actor,UUID target) {
        db.update("DELETE FROM profile_friendships WHERE user_low=least(?::uuid,?::uuid) AND user_high=greatest(?::uuid,?::uuid)",actor,target,actor,target);
    }
    @Transactional
    public void block(UUID actor,UUID target) {
        if(actor.equals(target)) throw new ApiException(422,"SELF_BLOCK_DENIED");
        access.lockPair(actor,target);
        if(!Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM users WHERE id=?)",Boolean.class,target))) throw new ApiException(404,"PROFILE_NOT_FOUND");
        db.update("INSERT INTO profile_blocks(blocker_id,blocked_id) VALUES (?,?) ON CONFLICT DO NOTHING",actor,target);
        removeFriend(actor,target);
        db.update("UPDATE profile_friend_requests SET state='BLOCKED',resolved_at=now() WHERE user_low=least(?::uuid,?::uuid) AND user_high=greatest(?::uuid,?::uuid) AND state='PENDING'",actor,target,actor,target);
        db.update("DELETE FROM developer_follows WHERE (user_id=? AND developer_id=?) OR (user_id=? AND developer_id=?)",actor,target,target,actor);
        db.update("UPDATE profile_notifications SET suppressed=true WHERE (recipient_id=? AND actor_id=?) OR (recipient_id=? AND actor_id=?)",actor,target,target,actor);
    }
    @Transactional
    public void unblock(UUID actor,UUID target) {access.lockPair(actor,target);db.update("DELETE FROM profile_blocks WHERE blocker_id=? AND blocked_id=?",actor,target);}
    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public Page<Person> blocks(UUID actor,String cursor,int limit) {
        return queries.people("SELECT blocked_id AS id,created_at AS at,'' AS cursor_kind FROM profile_blocks WHERE blocker_id=:viewer",new MapSqlParameterSource("viewer",actor),ProfileCursor.parse(cursor,limit),actor);
    }
}
