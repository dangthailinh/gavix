package com.gavix.profiles;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import static com.gavix.profiles.ProfileDtos.*;

@Service
class ProfileModerationService {
    private final JdbcTemplate db;
    private final ProfileAccess access;
    private final ProfileRepository repository;
    private final ProfileQueries queries;
    private final ProfileNotifications notifications;
    ProfileModerationService(JdbcTemplate db,ProfileAccess access,ProfileRepository repository,ProfileQueries queries,ProfileNotifications notifications) {
        this.db=db;this.access=access;this.repository=repository;this.queries=queries;this.notifications=notifications;
    }
    @Transactional
    public void report(AccountPrincipal actor,ReportInput body) {
        access.writer(actor);
        if(body.kind()==ReportKind.PROFILE) access.user(actor.id(),body.targetId());
        else {
            var targets=db.query("SELECT profile_id,author_id FROM profile_comments WHERE id=? AND NOT hidden",(r,n)->new UUID[]{r.getObject(1,UUID.class),r.getObject(2,UUID.class)},body.targetId());
            if(targets.isEmpty()) throw new ApiException(404,"PROFILE_COMMENT_NOT_FOUND");
            access.section(actor.id(),targets.getFirst()[0],Section.comments);
            var author=access.user(actor.id(),targets.getFirst()[1]);
            if(author.blocked()) throw new ApiException(404,"PROFILE_COMMENT_NOT_FOUND");
        }
        db.update("INSERT INTO profile_reports(id,reporter_id,kind,target_id,reason) VALUES (?,?,?,?,?) ON CONFLICT DO NOTHING",UUID.randomUUID(),actor.id(),body.kind().name(),body.targetId(),body.reason().strip());
    }
    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public Page<Report> reports(String cursor,int limit) {
        var page=ProfileCursor.parse(cursor,limit);
        return page.page(queries.rows("""
                SELECT p.*,p.created_at AS at,'' AS cursor_kind,
                  a.id AS avatar,b.id AS banner,
                  CASE WHEN p.kind='PROFILE' THEN concat(u.handle,E'\n',u.display_name,E'\n',u.bio) ELSE coalesce(c.body,'') END AS content,
                  CASE WHEN p.kind='PROFILE' THEN s.moderated_at IS NOT NULL ELSE coalesce(c.hidden,true) END AS hidden
                FROM profile_reports p LEFT JOIN users u ON p.kind='PROFILE' AND u.id=p.target_id
                LEFT JOIN profile_settings s ON s.user_id=u.id
                LEFT JOIN profile_media a ON a.user_id=u.id AND a.slot='avatar'
                LEFT JOIN profile_media b ON b.user_id=u.id AND b.slot='banner'
                LEFT JOIN profile_comments c ON p.kind='PROFILE_COMMENT' AND c.id=p.target_id
                WHERE p.resolved_at IS NULL
                """,new MapSqlParameterSource(),page,(r,n)->new Report(r.getObject("id",UUID.class),ReportKind.valueOf(r.getString("kind")),r.getObject("target_id",UUID.class),r.getString("reason"),r.getString("content"),
                        r.getObject("avatar")==null?null:"/api/v1/admin/profile-reports/"+r.getString("id")+"/media/avatar",
                        r.getObject("banner")==null?null:"/api/v1/admin/profile-reports/"+r.getString("id")+"/media/banner",r.getBoolean("hidden"),r.getTimestamp("at").toInstant())));
    }
    public com.gavix.shared.RasterImages.Image media(UUID report,String slot) {
        if(!Set.of("avatar","banner").contains(slot)) throw new ApiException(422,"INVALID_MEDIA_SLOT");
        return db.query("""
                SELECT m.content_type,m.content FROM profile_reports p JOIN profile_media m ON m.user_id=p.target_id
                WHERE p.id=? AND p.kind='PROFILE' AND m.slot=?
                """,(r,n)->new com.gavix.shared.RasterImages.Image(r.getString(1),r.getBytes(2)),report,slot)
                .stream().findFirst().orElseThrow(()->new ApiException(404,"IMAGE_NOT_FOUND"));
    }
    @Transactional
    public void resolve(UUID actor,UUID id,Resolution body) {
        record Target(ReportKind kind,UUID id) {}
        var target=db.query("SELECT kind,target_id FROM profile_reports WHERE id=?",(r,n)->new Target(ReportKind.valueOf(r.getString(1)),r.getObject(2,UUID.class)),id)
                .stream().findFirst().orElseThrow(()->new ApiException(404,"REPORT_NOT_FOUND"));
        UUID owner=target.kind()==ReportKind.PROFILE?target.id():db.query("SELECT profile_id FROM profile_comments WHERE id=?",(r,n)->r.getObject(1,UUID.class),target.id()).stream().findFirst().orElse(null);
        if(owner==null && body.action()==ResolutionAction.HIDE) throw new ApiException(404,"PROFILE_COMMENT_NOT_FOUND");
        // A removed account/comment must not leave an undismissable report in the queue.
        access.lockPair(actor,owner==null?actor:owner);
        boolean unresolved=Boolean.TRUE.equals(db.queryForObject("SELECT resolved_at IS NULL FROM profile_reports WHERE id=? FOR UPDATE",Boolean.class,id));
        if(!unresolved) throw new ApiException(409,"REPORT_ALREADY_RESOLVED");
        if(body.action()==ResolutionAction.HIDE) {
            if(target.kind()==ReportKind.PROFILE) {
                repository.ensure(owner);
                db.update("UPDATE profile_settings SET moderated_at=now() WHERE user_id=?",owner);repository.bump(owner);
            } else {
                db.update("UPDATE profile_comments SET hidden=true WHERE id=?",target.id());notifications.suppress("PROFILE_COMMENT",target.id());
            }
        }
        db.update("UPDATE profile_reports SET resolved_at=now(),resolved_by=? WHERE kind=? AND target_id=? AND resolved_at IS NULL",actor,target.kind().name(),target.id());
        audit(actor,target.kind(),target.id(),body.action().name(),body.reason());
    }
    @Transactional
    public void restore(UUID actor,UUID target,String reason) {
        access.lockPair(actor,target);
        if(!Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM users WHERE id=?)",Boolean.class,target))) throw new ApiException(404,"PROFILE_NOT_FOUND");
        if(db.update("UPDATE profile_settings SET moderated_at=NULL WHERE user_id=? AND moderated_at IS NOT NULL",target)>0) {
            repository.bump(target);audit(actor,ReportKind.PROFILE,target,"RESTORE",reason);
        }
    }
    private void audit(UUID actor,ReportKind kind,UUID target,String action,String reason) {
        db.update("INSERT INTO profile_moderation_audit(id,actor_id,kind,target_id,action,reason) VALUES (?,?,?,?,?,?)",UUID.randomUUID(),actor,kind.name(),target,action,reason.strip());
    }
}
