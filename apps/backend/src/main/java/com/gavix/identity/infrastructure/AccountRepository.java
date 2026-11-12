package com.gavix.identity.infrastructure;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.HashSet;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import com.gavix.identity.domain.UserAccount;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AccountRepository {
    private final JdbcTemplate jdbc;
    public AccountRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }
    public static String normalize(String email) { return email.strip().toLowerCase(Locale.ROOT); }
    private UserAccount map(ResultSet rs, int row) throws SQLException {
        var id = rs.getObject("id", UUID.class);
        return new UserAccount(id, rs.getString("email"), rs.getString("password_hash"),
                rs.getString("handle"), rs.getString("display_name"), rs.getString("bio"),
                rs.getString("preferred_locale"), rs.getString("status"), rs.getTimestamp("email_verified_at") != null,
                rs.getLong("auth_version"), rs.getLong("lock_version"), new HashSet<>(jdbc.queryForList(
                        "SELECT role FROM user_roles WHERE user_id = ?", String.class, id)), rs.getTimestamp("created_at").toInstant());
    }
    public Optional<UserAccount> byEmail(String email) {
        return jdbc.query("SELECT * FROM users WHERE email_normalized = ?", this::map, normalize(email)).stream().findFirst();
    }
    public Optional<UserAccount> byId(UUID id) {
        return jdbc.query("SELECT * FROM users WHERE id = ?", this::map, id).stream().findFirst();
    }
    public Optional<UserAccount> lock(UUID id) {
        return jdbc.query("SELECT * FROM users WHERE id = ? FOR UPDATE", this::map, id).stream().findFirst();
    }
    public boolean create(UUID id, String email, String passwordHash, String handle, String locale, boolean verified) {
        int changed = jdbc.update("""
                INSERT INTO users (id, email, email_normalized, password_hash, handle, display_name,
                    preferred_locale, email_verified_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT DO NOTHING
                """, id, normalize(email), normalize(email), passwordHash, handle, handle, locale,
                verified ? java.sql.Timestamp.from(java.time.Instant.now()) : null);
        if (changed == 1) jdbc.update("INSERT INTO user_roles(user_id, role) VALUES (?, 'USER')", id);
        return changed == 1;
    }
    public void enqueue(UUID id, String purpose, String locale) {
        jdbc.update("INSERT INTO auth_mail_jobs(id, user_id, purpose, locale) VALUES (?, ?, ?, ?)",
                UUID.randomUUID(), id, purpose, locale);
    }
    public Optional<UserAccount> byIdentity(String provider, String subject) {
        return jdbc.query("SELECT u.* FROM users u JOIN oauth_identities o ON o.user_id=u.id WHERE o.provider=? AND o.subject=?",
                this::map, provider, subject).stream().findFirst();
    }
    public boolean link(String provider, String subject, UUID userId) {
        // Existing legacy identities are retained; new links allow one identity per provider.
        // Link callers hold the account row lock; fresh provisioning owns a new account.
        return jdbc.update("""
                INSERT INTO oauth_identities(provider,subject,user_id)
                SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM oauth_identities WHERE user_id=? AND provider=?)
                ON CONFLICT DO NOTHING
                """, provider, subject, userId, userId, provider) == 1;
    }
}
