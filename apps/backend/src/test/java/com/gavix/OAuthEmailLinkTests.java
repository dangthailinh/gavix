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
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class OAuthEmailLinkTests extends PostgresTestSupport {
    @Autowired IdentityService identity;
    @Autowired AccountRepository accounts;
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder passwords;

    @BeforeEach void reset() {
        jdbc.execute("TRUNCATE users, user_roles, oauth_identities, auth_tokens, auth_mail_jobs, spring_session, spring_session_attributes CASCADE");
    }

    private String otherProvider(String provider) { return "google".equals(provider) ? "github" : "google"; }

    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void verifiedEmailLinksToOtherProviderAccountWithoutChangingProfileOrRoles(String provider) {
        var original = identity.oauth(otherProvider(provider), "original-owner", "member@gmail.com", "vi", null, null);
        var linked = identity.oauth(provider, "new-owner", "Member@GMAIL.com", "en", null, null);
        assertThat(linked).isEqualTo(original);
        assertThat(accounts.byIdentity(provider, "new-owner")).contains(original);
        assertThat(accounts.byIdentity(otherProvider(provider), "original-owner")).contains(original);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users", Integer.class)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities", Integer.class)).isEqualTo(2);
    }

    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void verifiedPasswordAccountKeepsItsPasswordAfterLink(String provider) {
        var id = UUID.randomUUID();
        String password = "Existing safe passphrase 935!";
        assertThat(accounts.create(id, "password@gmail.com", passwords.encode(password), "password_owner", "vi", true)).isTrue();
        var original = accounts.byId(id).orElseThrow();
        assertThat(identity.oauth(provider, "password-provider", original.email(), "en", null, null)).isEqualTo(original);
        assertThat(identity.login(original.email(), password)).isEqualTo(original);
    }

    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void unverifiedLocalAccountIsNotLinkedOrMarkedVerified(String provider) {
        var id = UUID.randomUUID();
        assertThat(accounts.create(id, "pending@gmail.com", null, "pending_owner", "vi", false)).isTrue();
        var original = accounts.byId(id).orElseThrow();
        assertThatThrownBy(() -> identity.oauth(provider, "pending-provider", original.email(), "vi", null, null))
                .isInstanceOf(AuthException.class).hasMessage("OAUTH_ACCOUNT_LINK_REQUIRED");
        assertThat(accounts.byId(id)).contains(original);
        assertThat(accounts.byIdentity(provider, "pending-provider")).isEmpty();
    }

    @ParameterizedTest
    @CsvSource({"google,SUSPENDED", "google,DELETION_PENDING", "google,ANONYMIZED",
            "github,SUSPENDED", "github,DELETION_PENDING", "github,ANONYMIZED"})
    void inactiveAccountsCannotBeLinked(String provider, String status) {
        var user = identity.oauth(otherProvider(provider), "inactive-owner", "inactive@gmail.com", "vi", null, null);
        jdbc.update("UPDATE users SET status=? WHERE id=?", status, user.id());
        assertThatThrownBy(() -> identity.oauth(provider, "inactive-provider", user.email(), "vi", null, null))
                .hasMessage("INVALID_CREDENTIALS");
        assertThat(accounts.byIdentity(provider, "inactive-provider")).isEmpty();
    }

    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void missingVerifiedEmailCannotLinkToAnExistingAccount(String provider) {
        var original = identity.oauth(otherProvider(provider), "verified-owner", "verified@gmail.com", "vi", null, null);
        assertThatThrownBy(() -> identity.oauth(provider, "unverified-provider", null, "vi", null, null))
                .hasMessage("OAUTH_VERIFIED_EMAIL_REQUIRED");
        assertThat(accounts.byId(original.id())).contains(original);
        assertThat(accounts.byIdentity(provider, "unverified-provider")).isEmpty();
    }

    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void existingIdentityKeepsItsOwnerEvenWhenEmailMatchesAnotherAccount(String provider) {
        var owner = identity.oauth(provider, "stable-subject", "original@gmail.com", "vi", null, null);
        var other = identity.oauth(otherProvider(provider), "other-subject", "other@gmail.com", "vi", null, null);
        assertThat(identity.oauth(provider, "stable-subject", other.email(), "en", null, null)).isEqualTo(owner);
        assertThatThrownBy(() -> identity.oauth(provider, "stable-subject", other.email(), "vi", other.id(), other.authVersion()))
                .hasMessage("OAUTH_IDENTITY_IN_USE");
        assertThat(accounts.byIdentity(provider, "stable-subject")).contains(owner);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users", Integer.class)).isEqualTo(2);
    }

    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void anotherSubjectCannotReplaceAnExistingLink(String provider) {
        var original = identity.oauth(provider, "first-subject", "shared@gmail.com", "vi", null, null);
        assertThatThrownBy(() -> identity.oauth(provider, "second-subject", original.email(), "vi", null, null))
                .hasMessage("OAUTH_IDENTITY_IN_USE");
        assertThat(accounts.byIdentity(provider, "first-subject")).contains(original);
        assertThat(accounts.byIdentity(provider, "second-subject")).isEmpty();
    }

    @ParameterizedTest
    @CsvSource({"google,false", "google,true", "github,false", "github,true"})
    void concurrentCallbacksForSameIdentityReturnOneAccount(String provider, boolean alreadyRegistered) throws Exception {
        String email = "parallel@gmail.com";
        UUID originalId = alreadyRegistered ? identity.oauth(otherProvider(provider), "parallel-original", email, "vi", null, null).id() : null;
        var barrier = new CyclicBarrier(4);
        try (var executor = Executors.newFixedThreadPool(4)) {
            List<Future<UUID>> results = new ArrayList<>();
            for (int i = 0; i < 4; i++) results.add(executor.submit(() -> {
                barrier.await(10, TimeUnit.SECONDS);
                return identity.oauth(provider, "parallel-provider", email, "vi", null, null).id();
            }));
            List<UUID> ids = new ArrayList<>();
            for (var result : results) ids.add(result.get(20, TimeUnit.SECONDS));
            assertThat(ids).containsOnly(ids.getFirst());
            if (originalId != null) assertThat(ids).containsOnly(originalId);
        }
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users", Integer.class)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities WHERE provider=?", Integer.class, provider)).isEqualTo(1);
    }

    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void concurrentDifferentSubjectsCannotBothLinkToTheSameAccount(String provider) throws Exception {
        var original = identity.oauth(otherProvider(provider), "race-original", "race@gmail.com", "vi", null, null);
        var barrier = new CyclicBarrier(2);
        try (var executor = Executors.newFixedThreadPool(2)) {
            List<Future<String>> results = new ArrayList<>();
            for (String subject : List.of("race-one", "race-two")) results.add(executor.submit(() -> {
                barrier.await(10, TimeUnit.SECONDS);
                try {
                    return identity.oauth(provider, subject, original.email(), "vi", null, null).id().toString();
                } catch (AuthException ex) { return ex.code(); }
            }));
            assertThat(List.of(results.get(0).get(20, TimeUnit.SECONDS), results.get(1).get(20, TimeUnit.SECONDS)))
                    .containsExactlyInAnyOrder(original.id().toString(), "OAUTH_IDENTITY_IN_USE");
        }
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities WHERE provider=?", Integer.class, provider)).isEqualTo(1);
    }

    @Test void simultaneousGoogleAndGithubFirstLoginShareOneAccount() throws Exception {
        var barrier = new CyclicBarrier(2);
        try (var executor = Executors.newFixedThreadPool(2)) {
            List<Future<UUID>> results = new ArrayList<>();
            for (String provider : List.of("google", "github")) results.add(executor.submit(() -> {
                barrier.await(10, TimeUnit.SECONDS);
                return identity.oauth(provider, "cross-provider-subject", "simultaneous@gmail.com", "vi", null, null).id();
            }));
            assertThat(results.get(0).get(20, TimeUnit.SECONDS)).isEqualTo(results.get(1).get(20, TimeUnit.SECONDS));
        }
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users", Integer.class)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities", Integer.class)).isEqualTo(2);
    }

    @Test void googleThirdPartyEmailRequiresExplicitLinkButKnownIdentityCanStillLogin() {
        var original = identity.oauth("github", "third-party-owner", "external@example.com", "vi", null, null);
        assertThatThrownBy(() -> identity.oauth("google", "external-google", original.email(), "vi", null, null))
                .hasMessage("OAUTH_ACCOUNT_LINK_REQUIRED");
        assertThat(identity.oauth("google", "external-google", original.email(), "vi", original.id(), original.authVersion())).isEqualTo(original);
        assertThat(identity.oauth("google", "external-google", null, "vi", null, null)).isEqualTo(original);
    }
}
