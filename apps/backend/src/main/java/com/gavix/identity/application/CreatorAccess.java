package com.gavix.identity.application;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.infrastructure.AccountRepository;
import com.gavix.shared.ApiException;
import org.springframework.stereotype.Service;

/** Identity boundary for creator features; roles and verification are always read server-side. */
@Service
public class CreatorAccess {
    private final AccountRepository accounts;
    public CreatorAccess(AccountRepository accounts) { this.accounts = accounts; }
    public void requireCreator(AccountPrincipal actor) {
        var account = accounts.byId(actor.id()).orElseThrow(() -> new ApiException(401,"AUTHENTICATION_REQUIRED"));
        if (!account.active() || !account.emailVerified() || (!account.roles().contains("CREATOR") && !account.roles().contains("ADMIN")))
            throw new ApiException(403,"CREATOR_ACCESS_REQUIRED");
    }
}
