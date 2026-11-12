package com.gavix.identity.domain;

import java.util.Set;
import java.util.UUID;

public record UserAccount(UUID id, String email, String passwordHash, String handle, String displayName,
        String bio, String preferredLocale, String status, boolean emailVerified, long authVersion,
        long lockVersion, Set<String> roles) {
    public boolean active() { return "ACTIVE".equals(status); }
    public PrivateView privateView() {
        return new PrivateView(id, email, emailVerified, handle, displayName, bio, preferredLocale, roles, status);
    }
    public record PrivateView(UUID id, String email, boolean emailVerified, String handle, String displayName,
            String bio, String preferredLocale, Set<String> roles, String status) {}
}
