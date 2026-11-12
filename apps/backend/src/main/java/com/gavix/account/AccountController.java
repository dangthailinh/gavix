package com.gavix.account;

import com.gavix.security.GavixPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/me")
public class AccountController {
    private final AccountService accounts;
    public AccountController(AccountService accounts) { this.accounts = accounts; }
    @GetMapping
    ResponseEntity<AccountService.Account> get(@AuthenticationPrincipal GavixPrincipal principal) {
        var account = accounts.get(principal.userId());
        return ResponseEntity.ok().eTag(Long.toString(account.version())).body(account);
    }
    @PatchMapping
    ResponseEntity<AccountService.Account> update(@AuthenticationPrincipal GavixPrincipal principal,
        @RequestHeader(value="If-Match", required=false) String match, @RequestBody @Valid AccountService.ProfileEdit edit) {
        if (match == null) throw new AccountException(428, "PROFILE_VERSION_REQUIRED");
        if (!match.matches("\"[0-9]{1,18}\"")) throw new AccountException(400, "INVALID_PROFILE_VERSION");
        var account = accounts.update(principal.userId(), Long.parseLong(match.substring(1, match.length()-1)), edit);
        return ResponseEntity.ok().eTag(Long.toString(account.version())).body(account);
    }
    @GetMapping("/connections")
    Object connections(@AuthenticationPrincipal GavixPrincipal principal) { return accounts.connections(principal.userId()); }
}
