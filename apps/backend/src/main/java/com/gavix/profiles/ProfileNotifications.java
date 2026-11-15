package com.gavix.profiles;

import com.gavix.shared.ApiException;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import static com.gavix.profiles.ProfileDtos.*;

@Service
class ProfileNotifications {
    private final JdbcTemplate db;
    private final NamedParameterJdbcTemplate named;
    private final PublicProfiles identities;
    ProfileNotifications(JdbcTemplate db,PublicProfiles identities) {this.db=db;this.named=new NamedParameterJdbcTemplate(db);this.identities=identities;}
    void add(UUID recipient,UUID actor,String kind,UUID source) {
        if(!recipient.equals(actor)) db.update("INSERT INTO profile_notifications(recipient_id,actor_id,kind,source_id) VALUES (?,?,?,?) ON CONFLICT DO NOTHING",recipient,actor,kind,source);
    }
    void suppress(String kind,UUID source) { db.update("UPDATE profile_notifications SET suppressed=true WHERE kind=? AND source_id=?",kind,source); }
    private static final String VISIBLE="n.recipient_id=:viewer AND NOT n.suppressed AND "+ProfileQueries.visiblePerson("n.actor_id")+
            " AND (n.kind<>'PROFILE_COMMENT' OR EXISTS(SELECT 1 FROM profile_comments c WHERE c.id=n.source_id AND NOT c.hidden))";
    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public Notifications list(UUID actor,String cursor,int limit) {
        if(limit<1 || limit>50) throw new ApiException(422,"INVALID_PAGE_LIMIT");
        Long before=cursor==null?null:number(cursor);
        var params=new MapSqlParameterSource("viewer",actor).addValue("before",before).addValue("limit",limit+1);
        var rows=named.query("SELECT n.* FROM profile_notifications n WHERE "+VISIBLE+(before==null?"":" AND n.id<:before")+" ORDER BY n.id DESC LIMIT :limit",params,
                (r,n)->new Notification(r.getString("id"),r.getString("kind"),r.getObject("source_id",UUID.class),new Identity(r.getObject("actor_id",UUID.class),null,null,null),r.getTimestamp("created_at").toInstant(),r.getTimestamp("read_at")!=null));
        var projected=identities.project(rows.stream().map(n->n.actor().id()).toList(),actor);
        var items=rows.stream().limit(limit).map(n->new Notification(n.id(),n.kind(),n.sourceId(),projected.get(n.actor().id()).identity(),n.createdAt(),n.read())).toList();
        long unread=Objects.requireNonNull(named.queryForObject("SELECT count(*) FROM profile_notifications n WHERE "+VISIBLE+" AND n.read_at IS NULL",params,Long.class));
        return new Notifications(items,rows.size()>limit?items.getLast().id():null,unread);
    }
    void read(UUID actor,String through) { db.update("UPDATE profile_notifications SET read_at=now() WHERE recipient_id=? AND id<=? AND read_at IS NULL",actor,number(through)); }
    private static long number(String value) {
        try {long id=Long.parseLong(value);if(id<=0)throw new NumberFormatException();return id;}
        catch(NumberFormatException ex) {throw new ApiException(422,"INVALID_CURSOR");}
    }
}
