package com.gavix.administration;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import com.gavix.identity.api.AuthException;

@Repository
public class AdminRepository {
    static final int PAGE_SIZE = 25;
    private static final String USER_COLUMNS = """
        SELECT u.id,u.email,u.email_verified_at,u.handle,u.display_name,u.status,u.created_at,u.lock_version,
          ARRAY(SELECT r.role::text FROM user_roles r WHERE r.user_id=u.id ORDER BY r.role) AS roles FROM users u
        """;
    private final JdbcTemplate jdbc;
    public AdminRepository(JdbcTemplate jdbc) { this.jdbc=jdbc; }
    private static List<String> strings(ResultSet rs,String column) throws SQLException {
        var array=rs.getArray(column);
        try { return List.copyOf(Arrays.asList((String[]) array.getArray())); }
        finally { array.free(); }
    }
    private AdminDtos.User mapUser(ResultSet rs,int row) throws SQLException {
        return new AdminDtos.User(rs.getObject("id",UUID.class),rs.getString("email"),
            rs.getTimestamp("email_verified_at")!=null,rs.getString("handle"),rs.getString("display_name"),
            rs.getString("status"),strings(rs,"roles"),rs.getTimestamp("created_at").toInstant(),rs.getLong("lock_version"));
    }
    public AdminDtos.User user(UUID id) {
        return jdbc.query(USER_COLUMNS+" WHERE u.id=?",this::mapUser,id).stream().findFirst()
            .orElseThrow(() -> new AuthException(404,"ADMIN_USER_NOT_FOUND"));
    }
    public AdminDtos.Page<AdminDtos.User> users(String query,String role,int page) {
        var rows=jdbc.query(USER_COLUMNS+"""
            WHERE (?='' OR strpos(lower(concat_ws(' ',u.email,u.handle,u.display_name)),lower(?))>0)
              AND (?='' OR EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role=?))
            ORDER BY u.created_at DESC,u.id DESC LIMIT ? OFFSET ?
            """,this::mapUser,query,query,role,role,PAGE_SIZE+1,(long)page*PAGE_SIZE);
        return page(rows,page);
    }
    public AdminDtos.Overview overview() {
        return jdbc.queryForObject("""
            SELECT count(*) AS total,count(*) FILTER(WHERE status='ACTIVE') AS active,
              count(*) FILTER(WHERE EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND role='CREATOR')) AS creators,
              count(*) FILTER(WHERE EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND role='MODERATOR')) AS moderators,
              count(*) FILTER(WHERE EXISTS(SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND role='ADMIN')) AS admins
            FROM users u
            """,(rs,row) -> new AdminDtos.Overview(rs.getLong("total"),rs.getLong("active"),rs.getLong("creators"),
                rs.getLong("moderators"),rs.getLong("admins")));
    }
    public AdminDtos.Page<AdminDtos.Audit> audit(int page) {
        return page(jdbc.query("SELECT * FROM admin_role_audit ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?",
            (rs,row) -> new AdminDtos.Audit(rs.getObject("id",UUID.class),rs.getObject("actor_id",UUID.class),
                rs.getObject("target_id",UUID.class),rs.getString("actor_handle"),rs.getString("target_handle"),
                strings(rs,"previous_roles"),strings(rs,"new_roles"),rs.getString("reason"),rs.getTimestamp("created_at").toInstant()),
                PAGE_SIZE+1,(long)page*PAGE_SIZE),page);
    }
    private static <T> AdminDtos.Page<T> page(List<T> rows,int page) {
        return new AdminDtos.Page<>(List.copyOf(rows.subList(0,Math.min(PAGE_SIZE,rows.size()))),page,PAGE_SIZE,rows.size()>PAGE_SIZE);
    }
}
