package com.gavix.games;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import jakarta.validation.constraints.*;
import jakarta.validation.Valid;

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
            @Pattern(regexp="[a-f0-9]{64}") @NotNull String sha256,
            @Size(min=1,max=5) List<@NotNull @Pattern(regexp="action|adventure|puzzle|casual|simulation") String> categories,
            @Size(max=240) String entryPoint, @Valid GamePresentation presentation) {
        public Create(UUID clientRequestId, UUID gameId, String title, String description, String category,
                String platform, boolean aiAssisted, String versionLabel, String fileName, long bytes, String sha256, List<String> categories) {
            this(clientRequestId,gameId,title,description,category,platform,aiAssisted,versionLabel,fileName,bytes,sha256,categories,null,null);
        }
        public Create(UUID clientRequestId, UUID gameId, String title, String description, String category,
                String platform, boolean aiAssisted, String versionLabel, String fileName, long bytes, String sha256) {
            this(clientRequestId,gameId,title,description,category,platform,aiAssisted,versionLabel,fileName,bytes,sha256,null);
        }
    }
    public record Release(UUID id, UUID gameId, String title, String description, String category,
            String platform, boolean aiAssisted, String versionLabel, String fileName, long bytes,
            String sha256, String state, String reason, Instant createdAt, Instant expiresAt, List<String> categories,
            Instant updatedAt, boolean htmlReady, String entryPoint, GamePresentation presentation,
            String jobStage, Instant processingStartedAt, Instant nextAttemptAt, int attempts, String reviewNote) {}
    public record Ticket(Release release, String uploadUrl) {
        @Override public String toString() { return "Ticket[release=" + release.id() + "]"; }
    }
    public record Page(List<Release> items, int page, boolean hasMore) {}
    public record Config(boolean enabled, boolean scanEnabled, long maxFileBytes, long userQuotaBytes, int maxPending, boolean html5Enabled) {}
    public record Review(@NotNull Boolean approve, @Size(max=1000) String note) {
        public Review(Boolean approve) { this(approve, null); }
    }
}
