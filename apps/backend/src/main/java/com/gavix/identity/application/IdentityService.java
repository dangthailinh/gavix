package com.gavix.identity.application;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import com.gavix.identity.api.AuthDtos;
import com.gavix.identity.api.AuthException;
import com.gavix.identity.domain.UserAccount;
import com.gavix.identity.infrastructure.AccountRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IdentityService {
    private final AccountRepository accounts;
    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwords;
    private final String dummyHash;
    private static final Set<String> COMMON = Set.of("passwordpassword", "password1234", "password12345",
            "password123456", "123456789012", "1234567890123", "qwertyuiop123", "abcdefghijkl");
    public IdentityService(AccountRepository accounts, JdbcTemplate jdbc, PasswordEncoder passwords) {
        this.accounts = accounts;
        this.jdbc = jdbc;
        this.passwords = passwords;
        this.dummyHash = passwords.encode(UUID.randomUUID().toString());
    }
    public static void checkPassword(String password) {
        if (password == null || password.length() < 12 || password.length() > 128
                || password.isBlank() || COMMON.contains(password.toLowerCase(Locale.ROOT))
                || password.chars().distinct().count() == 1) throw new AuthException(422, "PASSWORD_TOO_WEAK");
    }
    @Transactional
    public void register(AuthDtos.Registration input) {
        checkPassword(input.password());
        String hash = passwords.encode(input.password()); // Equal expensive work for duplicate registrations.
        var id = UUID.randomUUID();
        if (accounts.create(id, input.email(), hash, input.handle(), input.locale(), false)) {
            accounts.enqueue(id, "VERIFY_EMAIL", input.locale());
        } else if (Boolean.TRUE.equals(jdbc.queryForObject("SELECT EXISTS(SELECT 1 FROM users WHERE handle=?)", Boolean.class, input.handle()))) {
            // Handles are public; report collisions without revealing whether an email is registered.
            throw new AuthException(409, "HANDLE_TAKEN");
        }
    }
    public UserAccount login(String email, String password) {
        var user = accounts.byEmail(email).orElse(null);
        boolean matches = passwords.matches(password, user == null || user.passwordHash() == null ? dummyHash : user.passwordHash());
        if (!matches || user == null || user.passwordHash() == null || !user.active()) {
            throw new AuthException(401, "INVALID_CREDENTIALS");
        }
        return user;
    }
    @Transactional
    public void requestReset(AuthDtos.ResetRequest input) {
        accounts.byEmail(input.email()).filter(UserAccount::active)
                .ifPresent(user -> accounts.enqueue(user.id(), "RESET_PASSWORD", input.locale()));
    }
    @Transactional
    public void requestVerification(UUID id) {
        var user = accounts.byId(id).orElseThrow(() -> new AuthException(401, "AUTHENTICATION_REQUIRED"));
        if (user.email() == null) throw new AuthException(422, "EMAIL_REQUIRED");
        if (user.active() && !user.emailVerified()) accounts.enqueue(id, "VERIFY_EMAIL", user.preferredLocale());
    }
    @Transactional
    public void consume(String rawToken, String purpose, String newPassword) {
        var tokens = jdbc.queryForList("SELECT user_id FROM auth_tokens WHERE token_hash=? AND purpose=?",
                UUID.class, tokenHash(rawToken), purpose);
        if (tokens.isEmpty()) throw new AuthException(422, "TOKEN_INVALID_OR_EXPIRED");
        UUID userId = tokens.getFirst();
        // All token consumption for an account serializes here, including concurrent resets.
        var user = accounts.lock(userId).orElseThrow(() -> new AuthException(422, "TOKEN_INVALID_OR_EXPIRED"));
        if (!user.active()) throw new AuthException(422, "TOKEN_INVALID_OR_EXPIRED");
        if (newPassword != null) checkPassword(newPassword);
        int used = jdbc.update("""
                UPDATE auth_tokens SET used_at=now() WHERE token_hash=? AND purpose=? AND used_at IS NULL AND expires_at>now()
                """, tokenHash(rawToken), purpose);
        if (used != 1) throw new AuthException(422, "TOKEN_INVALID_OR_EXPIRED");
        if ("VERIFY_EMAIL".equals(purpose)) {
            jdbc.update("UPDATE users SET email_verified_at=coalesce(email_verified_at,now()), updated_at=now(), lock_version=lock_version+1 WHERE id=?", userId);
        } else {
            jdbc.update("""
                    UPDATE users SET password_hash=?, auth_version=auth_version+1, lock_version=lock_version+1,
                        updated_at=now() WHERE id=?
                    """, passwords.encode(newPassword), userId);
            jdbc.update("UPDATE auth_tokens SET used_at=now() WHERE user_id=? AND purpose='RESET_PASSWORD' AND used_at IS NULL", userId);
            jdbc.update("DELETE FROM auth_mail_jobs WHERE user_id=? AND purpose='RESET_PASSWORD'", userId);
            jdbc.update("DELETE FROM spring_session WHERE principal_name=?", userId.toString());
        }
    }
    public static String tokenHash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException impossible) { throw new IllegalStateException(impossible); }
    }
    @Transactional
    public UserAccount oauth(String provider, String subject, String verifiedEmail, String locale, UUID linkTo, Long expectedVersion) {
        return oauth(provider, subject, verifiedEmail, locale, linkTo, expectedVersion,
                "github".equals(provider) || ("google".equals(provider) && verifiedEmail != null
                        && AccountRepository.normalize(verifiedEmail).endsWith("@gmail.com")));
    }
    @Transactional
    public UserAccount oauth(String provider, String subject, String verifiedEmail, String locale, UUID linkTo,
            Long expectedVersion, boolean authoritativeEmail) {
        if (!("google".equals(provider) || "github".equals(provider)) || subject == null || subject.isBlank()
                || subject.length() > 255) {
            throw new AuthException(401, "OAUTH_VERIFIED_EMAIL_REQUIRED");
        }
        var existing = accounts.byIdentity(provider, subject);
        // Identity (provider + immutable subject) is the login key. Legacy owners without email
        // must not be locked out, reassigned or silently merged when a provider stops returning email.
        if (linkTo == null && existing.isPresent()) {
            if (!existing.get().active()) throw new AuthException(401,"INVALID_CREDENTIALS");
            return existing.get();
        }
        if (verifiedEmail == null || verifiedEmail.length() > 254
                || !verifiedEmail.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+"))
            throw new AuthException(401,"OAUTH_VERIFIED_EMAIL_REQUIRED");
        if (linkTo != null) {
            var target = accounts.lock(linkTo).orElseThrow(() -> new AuthException(401, "AUTHENTICATION_REQUIRED"));
            if (!target.active() || !target.emailVerified() || expectedVersion == null || target.authVersion() != expectedVersion)
                throw new AuthException(403, "OAUTH_LINK_NOT_ALLOWED");
            if (existing.isPresent() && !existing.get().id().equals(linkTo)) throw new AuthException(409, "OAUTH_IDENTITY_IN_USE");
            if (existing.isEmpty() && !accounts.link(provider, subject, linkTo)) throw new AuthException(409, "OAUTH_IDENTITY_IN_USE");
            return target;
        }
        var sameEmail = accounts.byEmail(verifiedEmail);
        if (sameEmail.isPresent()) return linkByVerifiedEmail(provider, subject, verifiedEmail, sameEmail.get().id(), authoritativeEmail);
        UUID id = UUID.randomUUID();
        String handle = "user_" + id.toString().replace("-", "").substring(0, 24);
        if (!accounts.create(id, verifiedEmail, null, handle, locale, true)) {
            // A concurrent callback may have provisioned this email while INSERT waited.
            var concurrent = accounts.byEmail(verifiedEmail)
                    .orElseThrow(() -> new AuthException(409, "OAUTH_ACCOUNT_LINK_REQUIRED"));
            return linkByVerifiedEmail(provider, subject, verifiedEmail, concurrent.id(), authoritativeEmail);
        }
        if (!accounts.link(provider, subject, id)) throw new AuthException(409, "OAUTH_IDENTITY_IN_USE");
        return accounts.byId(id).orElseThrow();
    }
    private UserAccount linkByVerifiedEmail(String provider, String subject, String verifiedEmail, UUID accountId,
            boolean authoritativeEmail) {
        if (!authoritativeEmail) throw new AuthException(409, "OAUTH_ACCOUNT_LINK_REQUIRED");
        // The provider must attest current email ownership; the local email must also be verified.
        // Lock before checking/linking so concurrent callbacks cannot add two identities for a provider.
        var target = accounts.lock(accountId).orElseThrow(() -> new AuthException(409, "OAUTH_ACCOUNT_LINK_REQUIRED"));
        if (!target.active()) throw new AuthException(401, "INVALID_CREDENTIALS");
        if (!target.emailVerified() || target.email() == null
                || !AccountRepository.normalize(target.email()).equals(AccountRepository.normalize(verifiedEmail)))
            throw new AuthException(409, "OAUTH_ACCOUNT_LINK_REQUIRED");
        var linked = accounts.byIdentity(provider, subject);
        if (linked.isPresent()) {
            if (!linked.get().id().equals(target.id())) throw new AuthException(409, "OAUTH_IDENTITY_IN_USE");
            return target;
        }
        if (!accounts.link(provider, subject, target.id())) throw new AuthException(409, "OAUTH_IDENTITY_IN_USE");
        return target;
    }
}
