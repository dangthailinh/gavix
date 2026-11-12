package com.gavix.account;

import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class AccountServiceTest {
    @Autowired AccountService accounts;
    @Autowired org.springframework.jdbc.core.JdbcTemplate db;

    @Test void stableIdentityDoesNotMergeByEmail() {
        var first = accounts.signIn("google", "subject-a", "Creator", "same@example.com");
        var again = accounts.signIn("google", "subject-a", "Changed", "same@example.com");
        var other = accounts.signIn("github", "subject-b", "Creator", "same@example.com");
        assertThat(again.id()).isEqualTo(first.id());
        assertThat(other.id()).isNotEqualTo(first.id());
        assertThat(accounts.connections(first.id())).hasSize(1);
    }

    @Test void profileVersionProtectsConcurrentUpdates() {
        var first = accounts.signIn("google", "subject-c", "Creator", null);
        var edit = new AccountService.ProfileEdit("my_studio", "My Studio", "Hello", "en");
        var changed = accounts.update(first.id(), 0, edit);
        assertThat(changed.version()).isEqualTo(1);
        assertThat(changed.handle()).isEqualTo("my_studio");
        assertThatThrownBy(() -> accounts.update(first.id(), 0, edit)).isInstanceOf(AccountException.class)
            .hasMessage("PROFILE_VERSION_CONFLICT");
    }

    @Test void handleBelongsToOnlyOneAccount() {
        var first = accounts.signIn("google", "subject-d", "One", null);
        var second = accounts.signIn("google", "subject-e", "Two", null);
        var edit = new AccountService.ProfileEdit("unique_handle", "Creator", "", "vi");
        accounts.update(first.id(), 0, edit);
        assertThatThrownBy(() -> accounts.update(second.id(), 0, edit)).isInstanceOf(AccountException.class)
            .hasMessage("HANDLE_TAKEN");
    }
    @Test void suspensionBlocksExistingIdentity() {
        var account = accounts.signIn("github", "suspended-subject", "Creator", null);
        db.update("UPDATE users SET status='SUSPENDED' WHERE id=?", account.id());
        assertThatThrownBy(() -> accounts.signIn("github", "suspended-subject", "Creator", null))
            .isInstanceOf(AccountException.class).hasMessage("ACCOUNT_SUSPENDED");
    }
}
