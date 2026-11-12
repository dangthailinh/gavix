package com.gavix.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class AccountService {
    private final JdbcTemplate db;
    private final TransactionTemplate transactions;
    public AccountService(JdbcTemplate db, TransactionTemplate transactions) { this.db = db; this.transactions = transactions; }

    public record Account(UUID id, String handle, String displayName, String bio, String locale, Instant createdAt, long version) {}
    public record Connection(String provider, Instant connectedAt) {}
    public record ProfileEdit(@NotBlank @Pattern(regexp="[a-z0-9_]{3,32}") String handle,
        @NotBlank @Size(max=60) String displayName, @Size(max=500) String bio,
        @NotBlank @Pattern(regexp="vi|en") String locale) {}

    public Account signIn(String provider, String subject, String name, String verifiedEmail) {
        if (!List.of("google", "github").contains(provider) || subject == null || subject.isBlank() || subject.length() > 255)
            throw new AccountException(401, "INVALID_PROVIDER_IDENTITY");
        var existing = identity(provider, subject);
        if (!existing.isEmpty()) return get(existing.get(0));
        try {
            return transactions.execute(status -> {
                var id = UUID.randomUUID();
                var handle = "g_" + id.toString().replace("-", "").substring(0, 20);
                var displayName = name == null || name.isBlank() ? "GAVIX Creator" : name.strip().substring(0, Math.min(name.strip().length(), 60));
                db.update("INSERT INTO users(id,handle,display_name,created_at,updated_at) VALUES(?,?,?,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)", id, handle, displayName);
                db.update("INSERT INTO oauth_identities(id,user_id,provider,subject,verified_email,connected_at) VALUES(?,?,?,?,?,CURRENT_TIMESTAMP)",
                    UUID.randomUUID(), id, provider, subject, verifiedEmail != null && verifiedEmail.length() <= 254 ? verifiedEmail : null);
                return get(id);
            });
        } catch (DuplicateKeyException race) {
            var winner = identity(provider, subject);
            if (winner.isEmpty()) throw new AccountException(409, "IDENTITY_RETRY_REQUIRED");
            return get(winner.get(0));
        }
    }

    private List<UUID> identity(String provider, String subject) {
        return db.query("SELECT user_id FROM oauth_identities WHERE provider=? AND subject=?", (rs, row) -> rs.getObject(1, UUID.class), provider, subject);
    }
    public Account get(UUID id) {
        return db.query("SELECT * FROM users WHERE id=?", (rs, row) -> map(rs), id).stream().findFirst()
            .orElseThrow(() -> new AccountException(401, "ACCOUNT_UNAVAILABLE"));
    }
    private Account map(ResultSet rs) throws SQLException {
        if (!"ACTIVE".equals(rs.getString("status"))) throw new AccountException(403, "ACCOUNT_SUSPENDED");
        return new Account(rs.getObject("id", UUID.class), rs.getString("handle"), rs.getString("display_name"),
            rs.getString("bio"), rs.getString("preferred_locale"), rs.getTimestamp("created_at").toInstant(), rs.getLong("lock_version"));
    }
    public Account update(UUID id, long version, ProfileEdit edit) {
        get(id);
        if (Boolean.TRUE.equals(db.queryForObject("SELECT COUNT(*) > 0 FROM users WHERE handle=? AND id<>?", Boolean.class, edit.handle(), id)))
            throw new AccountException(409, "HANDLE_TAKEN");
        try {
            int updated = db.update("UPDATE users SET handle=?,display_name=?,bio=?,preferred_locale=?,updated_at=CURRENT_TIMESTAMP,lock_version=lock_version+1 WHERE id=? AND lock_version=? AND status='ACTIVE'",
                edit.handle(), edit.displayName().strip(), edit.bio() == null ? "" : edit.bio().strip(), edit.locale(), id, version);
            if (updated == 0) throw new AccountException(412, "PROFILE_VERSION_CONFLICT");
            return get(id);
        } catch (DuplicateKeyException conflict) { throw new AccountException(409, "HANDLE_TAKEN"); }
    }
    public List<Connection> connections(UUID id) {
        get(id);
        return db.query("SELECT provider,connected_at FROM oauth_identities WHERE user_id=? ORDER BY connected_at", (rs, row) ->
            new Connection(rs.getString(1), rs.getTimestamp(2).toInstant()), id);
    }
}
