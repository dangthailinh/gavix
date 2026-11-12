package com.gavix.security;

import java.io.Serializable;
import java.security.Principal;
import java.util.UUID;

public record GavixPrincipal(UUID userId) implements Principal, Serializable {
    @Override public String getName() { return userId.toString(); }
}
