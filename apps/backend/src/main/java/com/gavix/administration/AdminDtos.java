package com.gavix.administration;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

public final class AdminDtos {
    private AdminDtos() {}
    public record User(UUID id, String email, boolean emailVerified, String handle, String displayName,
            String status, List<String> roles, Instant createdAt, long version) {}
    public record Page<T>(List<T> items, int page, int pageSize, boolean hasMore) {}
    public record Overview(long totalUsers, long activeUsers, long creators, long moderators, long administrators) {}
    public record Roles(@NotEmpty @Size(max=4) Set<@NotBlank @Pattern(regexp="USER|CREATOR|MODERATOR|ADMIN") String> roles,
            @NotBlank @Size(min=5,max=500) String reason) {}
    public record Audit(UUID id, UUID actorId, UUID targetId, String actorHandle, String targetHandle,
            List<String> previousRoles, List<String> newRoles, String reason, Instant createdAt) {}
}
