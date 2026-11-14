package com.gavix.games;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class StudioDtos {
    private StudioDtos() {}
    public record Game(UUID gameId, String title, String platform, UUID draftId, UUID currentReleaseId,
            UUID latestReleaseId, String state, String reason, int versions, Instant updatedAt) {}
    public record Games(List<Game> items, int page, boolean hasMore) {}
    public record Usage(long usedBytes, long quotaBytes, long cleanupBytes, long mediaBytes, int pendingUploads, int maxPending) {}
    public record Event(String id, UUID releaseId, UUID gameId, String title, String versionLabel,
            String state, String reason, Instant createdAt, boolean read) {}
    public record Events(List<Event> items, long unreadCount, boolean hasMore) {}
    public record Preview(String playUrl, Instant expiresAt) {
        @Override public String toString() { return "Preview[expiresAt="+expiresAt+"]"; }
    }
    public record Activate(UUID expectedCurrentReleaseId) {}
    public record Read(@jakarta.validation.constraints.NotNull String throughId) {}
    public record Media(UUID id, String url) {}
}
