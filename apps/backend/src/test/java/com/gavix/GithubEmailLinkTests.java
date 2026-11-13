package com.gavix;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import com.gavix.identity.api.AuthException;
import com.gavix.identity.application.IdentityService;
import com.gavix.identity.infrastructure.AccountRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class GithubEmailLinkTests extends PostgresTestSupport {
    @Autowired IdentityService identity;
    @Autowired AccountRepository accounts;
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder passwords;

    @BeforeEach void reset() {
        jdbc.execute("TRUNCATE users, user_roles, oauth_identities, auth_tokens, auth_mail_jobs, spring_session, spring_session_attributes CASCADE");
    }

    @Test void verifiedGithubEmailLinksToGoogleAccountWithoutChangingProfileOrRoles() {
        var original = identity.oauth("google", "google-owner", "member@example.com", "vi", null, null);
        var linked = identity.oauth("github", "github-owner", "Member@EXAMPLE.com", "en", null, null);
        assertThat(linked).isEqualTo(original);
        assertThat(accounts.byIdentity("github", "github-owner")).contains(original);
        assertThat(accounts.byIdentity("google", "google-owner")).contains(original);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users", Integer.class)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities", Integer.class)).isEqualTo(2);
    }

    @Test void verifiedPasswordAccountKeepsItsPasswordAfterGithubLink() {
        var id = UUID.randomUUID();
        String password = "Existing safe passphrase 935!";
        assertThat(accounts.create(id, "password@example.com", passwords.encode(password), "password_owner", "vi", true)).isTrue();
        var original = accounts.byId(id).orElseThrow();
        assertThat(identity.oauth("github", "password-github", original.email(), "en", null, null)).isEqualTo(original);
        assertThat(identity.login(original.email(), password)).isEqualTo(original);
    }

    @Test void unverifiedLocalAccountIsNotLinkedOrMarkedVerified() {
        var id = UUID.randomUUID();
        assertThat(accounts.create(id, "pending@example.com", null, "pending_owner", "vi", false)).isTrue();
        var original = accounts.byId(id).orElseThrow();
        assertThatThrownBy(() -> identity.oauth("github", "pending-github", original.email(), "vi", null, null))
                .isInstanceOf(AuthException.class).hasMessage("OAUTH_ACCOUNT_LINK_REQUIRED");
        assertThat(accounts.byId(id)).contains(original);
        assertThat(accounts.byIdentity("github", "pending-github")).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {"SUSPENDED", "DELETION_PENDING", "ANONYMIZED"})
    void inactiveAccountsCannotBeLinked(String status) {
        var user = identity.oauth("google", "inactive-owner", "inactive@example.com", "vi", null, null);
        jdbc.update("UPDATE users SET status=? WHERE id=?", status, user.id());
        assertThatThrownBy(() -> identity.oauth("github", "inactive-github", user.email(), "vi", null, null))
                .hasMessage("INVALID_CREDENTIALS");
        assertThat(accounts.byIdentity("github", "inactive-github")).isEmpty();
    }

    @Test void missingVerifiedGithubEmailCannotLinkToAnExistingAccount() {
        var original = identity.oauth("google", "verified-owner", "verified@example.com", "vi", null, null);
        assertThatThrownBy(() -> identity.oauth("github", "unverified-github", null, "vi", null, null))
                .hasMessage("OAUTH_VERIFIED_EMAIL_REQUIRED");
        assertThat(accounts.byId(original.id())).contains(original);
        assertThat(accounts.byIdentity("github", "unverified-github")).isEmpty();
    }

    @Test void existingGithubIdentityKeepsItsOwnerEvenWhenEmailMatchesAnotherAccount() {
        var owner = identity.oauth("github", "stable-github", "original@example.com", "vi", null, null);
        var other = identity.oauth("google", "other-google", "other@example.com", "vi", null, null);
        assertThat(identity.oauth("github", "stable-github", other.email(), "en", null, null)).isEqualTo(owner);
        assertThatThrownBy(() -> identity.oauth("github", "stable-github", other.email(), "vi", other.id(), other.authVersion()))
                .hasMessage("OAUTH_IDENTITY_IN_USE");
        assertThat(accounts.byIdentity("github", "stable-github")).contains(owner);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users", Integer.class)).isEqualTo(2);
    }

    @Test void anotherGithubSubjectCannotReplaceAnExistingLink() {
        var original = identity.oauth("github", "first-github", "shared@example.com", "vi", null, null);
        assertThatThrownBy(() -> identity.oauth("github", "second-github", original.email(), "vi", null, null))
                .hasMessage("OAUTH_IDENTITY_IN_USE");
        assertThat(accounts.byIdentity("github", "first-github")).contains(original);
        assertThat(accounts.byIdentity("github", "second-github")).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void concurrentCallbacksForSameIdentityReturnOneAccount(boolean alreadyRegistered) throws Exception {
        String email = "parallel@example.com";
        UUID originalId = alreadyRegistered ? identity.oauth("google", "parallel-google", email, "vi", null, null).id() : null;
        var barrier = new CyclicBarrier(4);
        try (var executor = Executors.newFixedThreadPool(4)) {
            List<Future<UUID>> results = new ArrayList<>();
            for (int i = 0; i < 4; i++) results.add(executor.submit(() -> {
                barrier.await(10, TimeUnit.SECONDS);
                return identity.oauth("github", "parallel-github", email, "vi", null, null).id();
            }));
            List<UUID> ids = new ArrayList<>();
            for (var result : results) ids.add(result.get(20, TimeUnit.SECONDS));
            assertThat(ids).containsOnly(ids.getFirst());
            if (originalId != null) assertThat(ids).containsOnly(originalId);
        }
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users", Integer.class)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities WHERE provider='github'", Integer.class)).isEqualTo(1);
    }

    @Test void concurrentDifferentGithubSubjectsCannotBothLinkToTheSameAccount() throws Exception {
        var original = identity.oauth("google", "race-google", "race@example.com", "vi", null, null);
        var barrier = new CyclicBarrier(2);
        try (var executor = Executors.newFixedThreadPool(2)) {
            List<Future<String>> results = new ArrayList<>();
            for (String subject : List.of("race-one", "race-two")) results.add(executor.submit(() -> {
                barrier.await(10, TimeUnit.SECONDS);
                try {
                    return identity.oauth("github", subject, original.email(), "vi", null, null).id().toString();
                } catch (AuthException ex) { return ex.code(); }
            }));
            assertThat(List.of(results.get(0).get(20, TimeUnit.SECONDS), results.get(1).get(20, TimeUnit.SECONDS)))
                    .containsExactlyInAnyOrder(original.id().toString(), "OAUTH_IDENTITY_IN_USE");
        }
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities WHERE provider='github'", Integer.class)).isEqualTo(1);
    }
}
