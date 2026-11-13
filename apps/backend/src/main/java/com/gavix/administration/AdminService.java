package com.gavix.administration;

import com.gavix.identity.api.AuthException;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.domain.UserAccount;
import com.gavix.identity.infrastructure.AccountRepository;
import java.util.HashMap;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {
    private static final Set<String> ROLES=Set.of("USER","CREATOR","MODERATOR","ADMIN");
    private final JdbcTemplate jdbc;
    private final AccountRepository accounts;
    private final AdminRepository repository;
    public AdminService(JdbcTemplate jdbc,AccountRepository accounts,AdminRepository repository) {
        this.jdbc=jdbc; this.accounts=accounts; this.repository=repository;
    }
    @Transactional
    public AdminDtos.User changeRoles(AccountPrincipal principal,UUID targetId,long version,AdminDtos.Roles request) {
        var roles=request.roles();
        if (roles==null || !roles.contains("USER") || !ROLES.containsAll(roles)
                || request.reason()==null || request.reason().strip().length()<5 || request.reason().length()>500)
            throw new AuthException(422,"ADMIN_INVALID_ROLES");
        if (principal.id().equals(targetId)) throw new AuthException(409,"ADMIN_SELF_CHANGE_FORBIDDEN");
        // Serialize role edits so concurrent demotions cannot bypass the last-admin check.
        // Transaction-scoped lock is released on commit AND rollback; no Redis required.
        jdbc.execute("SELECT pg_advisory_xact_lock(110013004)");
        var locked=new HashMap<UUID,UserAccount>();
        for (var id:List.of(principal.id(),targetId).stream().sorted().toList()) {
            locked.put(id,accounts.lock(id).orElseThrow(() -> new AuthException(404,"ADMIN_USER_NOT_FOUND")));
        }
        var actor=locked.get(principal.id());
        if (!actor.active() || !actor.emailVerified() || !actor.roles().contains("ADMIN")
                || actor.authVersion()!=principal.authVersion() || !actor.roles().equals(principal.roles()))
            throw new AuthException(403,"ACCESS_DENIED");
        var target=locked.get(targetId);
        if (target.lockVersion()!=version) throw new AuthException(412,"ADMIN_VERSION_CONFLICT");
        if (target.roles().equals(roles)) return repository.user(targetId);
        if (!target.roles().containsAll(roles) && (!target.active() || !target.emailVerified()))
            throw new AuthException(409,"ADMIN_TARGET_NOT_ELIGIBLE");
        if (target.roles().contains("ADMIN") && !roles.contains("ADMIN")) {
            var remaining=jdbc.queryForObject("""
                SELECT count(*) FROM users u JOIN user_roles r ON r.user_id=u.id
                WHERE r.role='ADMIN' AND u.status='ACTIVE' AND u.email_verified_at IS NOT NULL AND u.id<>?
                """,Long.class,targetId);
            if (remaining==null || remaining==0) throw new AuthException(409,"ADMIN_LAST_ADMIN");
        }
        jdbc.update("DELETE FROM user_roles WHERE user_id=?",targetId);
        for (var role:roles.stream().sorted().toList()) jdbc.update("INSERT INTO user_roles(user_id,role) VALUES (?,?)",targetId,role);
        jdbc.update("UPDATE users SET auth_version=auth_version+1,lock_version=lock_version+1,updated_at=now() WHERE id=?",targetId);
        jdbc.update("DELETE FROM spring_session WHERE principal_name=?",targetId.toString());
        jdbc.update(connection -> {
            var statement=connection.prepareStatement("""
                INSERT INTO admin_role_audit(id,actor_id,target_id,actor_handle,target_handle,previous_roles,new_roles,reason)
                VALUES (?,?,?,?,?,?,?,?)
                """);
            statement.setObject(1,UUID.randomUUID()); statement.setObject(2,actor.id()); statement.setObject(3,targetId);
            statement.setString(4,actor.handle()); statement.setString(5,target.handle());
            statement.setArray(6,connection.createArrayOf("text",target.roles().stream().sorted().toArray(String[]::new)));
            statement.setArray(7,connection.createArrayOf("text",roles.stream().sorted().toArray(String[]::new)));
            statement.setString(8,request.reason().strip()); return statement;
        });
        return repository.user(targetId);
    }
}
