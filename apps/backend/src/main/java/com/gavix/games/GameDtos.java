package com.gavix.games;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import jakarta.validation.constraints.*;

public final class GameDtos {
    private GameDtos() {}
    public record Create(@NotNull UUID clientRequestId, UUID gameId,
            @NotBlank @Size(min=2,max=80) String title,
            @NotBlank @Size(min=10,max=2000) String description,
            @Pattern(regexp="action|adventure|puzzle|casual|simulation") @NotNull String category,
            @Pattern(regexp="WINDOWS|LINUX|MACOS|HTML5") @NotNull String platform, boolean aiAssisted,
            @Pattern(regexp="[A-Za-z0-9][A-Za-z0-9._-]{0,39}") @NotNull String versionLabel,
            @Pattern(regexp="[^/\\\\\\p{Cntrl}]{1,156}\\.[zZ][iI][pP]") @NotNull String fileName,
            @Min(1) @Max(104857600) long bytes,
            @Pattern(regexp="[a-f0-9]{64}") @NotNull String sha256) {}
    public record Release(UUID id, UUID gameId, String title, String description, String category,
            String platform, boolean aiAssisted, String versionLabel, String fileName, long bytes,
            String sha256, String state, String reason, Instant createdAt, Instant expiresAt) {}
    public record Ticket(Release release, String uploadUrl) {
        @Override public String toString() { return "Ticket[release=" + release.id() + "]"; }
    }
    public record Page(List<Release> items, int page, boolean hasMore) {}
    public record Config(boolean enabled, boolean scanEnabled, long maxFileBytes, long userQuotaBytes, int maxPending, boolean html5Enabled) {}
    public record Review(@NotNull Boolean approve) {}
}
