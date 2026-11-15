package com.gavix.identity.application;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import com.gavix.identity.api.AuthException;
import com.gavix.identity.domain.UserAccount;
import com.gavix.identity.infrastructure.AccountRepository;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {
    private final AccountRepository accounts;
    private final JdbcTemplate jdbc;
    private final com.gavix.profiles.ProfileAccess access;
    public ProfileService(AccountRepository accounts, JdbcTemplate jdbc, com.gavix.profiles.ProfileAccess access) {
        this.accounts = accounts; this.jdbc = jdbc; this.access = access;
    }
    public record Edit(@NotBlank @Pattern(regexp="[a-z0-9_]{3,32}") String handle,
            @NotBlank @Size(max=80) String displayName, @Size(max=1000) String bio,
            @NotBlank @Pattern(regexp="vi|en") String locale) {}
    public record Connection(String provider, Instant connectedAt) {}

    @Transactional
    public UserAccount.PrivateView update(UUID id, long version, Edit edit) {
        access.lockEditable(id,version);
        try {
            int changed = jdbc.update("""
                    UPDATE users SET handle=?,display_name=?,bio=?,preferred_locale=?,
                        updated_at=now(),lock_version=lock_version+1
                    WHERE id=? AND lock_version=? AND status='ACTIVE'
                    """, edit.handle(), edit.displayName().strip(), edit.bio() == null ? "" : edit.bio(), edit.locale(), id, version);
            if (changed != 1) {
                var user = accounts.byId(id).orElseThrow(() -> new AuthException(401,"AUTHENTICATION_REQUIRED"));
                if (!user.active()) throw new AuthException(401,"AUTHENTICATION_REQUIRED");
                throw new AuthException(412,"PROFILE_VERSION_CONFLICT");
            }
            // Keep the write and response read in one transaction so the ETag represents this write.
            return accounts.byId(id).orElseThrow().privateView();
        } catch (DuplicateKeyException ex) {
            throw new AuthException(409,"HANDLE_TAKEN");
        }
    }
    public List<Connection> connections(UUID id) {
        return jdbc.query("SELECT provider,created_at FROM oauth_identities WHERE user_id=? ORDER BY created_at,provider",
                (row, index) -> new Connection(row.getString("provider"), row.getTimestamp("created_at").toInstant()), id);
    }
}
