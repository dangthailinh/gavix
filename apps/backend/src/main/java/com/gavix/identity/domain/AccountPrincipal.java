package com.gavix.identity.domain;

import java.io.Serializable;
import java.security.Principal;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record AccountPrincipal(UUID id, long authVersion, Set<String> roles, Instant authenticatedAt)
        implements Principal, Serializable {
    @Override public String getName() { return id.toString(); }
    public static AccountPrincipal from(UserAccount user) {
        return new AccountPrincipal(user.id(), user.authVersion(), Set.copyOf(user.roles()), Instant.now());
    }
}
