package com.gavix.progression;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.*;

public final class ProgressionDtos {
    private ProgressionDtos() {}
    public enum Rule { GAME_EVENT, PLAYTIME }
    public record Definition(@NotBlank @Pattern(regexp="[A-Z][A-Z0-9_]{0,63}") String key,
            @NotBlank @Size(max=80) String title, @NotBlank @Size(max=500) String description,
            @Min(5) @Max(200) int xp, @Min(1) @Max(1000000000) long target, @NotNull Rule rule, boolean hidden) {}
    public record CatalogInput(@NotNull @Size(min=1,max=100) List<@NotNull @Valid Definition> achievements) {}
    public record Catalog(UUID gameId, long version, Instant publishedAt, boolean enabled,
            boolean serverKeyConfigured, Instant keyCreatedAt, List<Definition> achievements) {}
    public record CatalogState(@NotNull Boolean enabled) {}
    public record ServerKey(UUID keyId, String secret, Instant createdAt) {}
    public record Start(@NotNull UUID gameId, @NotNull UUID clientRequestId) {}
    public record Heartbeat(@Min(1) long sequence, boolean paused) {}
    public record Session(UUID id, UUID gameId, String channel, long sequence, long playedSeconds,
            Instant startedAt, Instant expiresAt, boolean paused, boolean ended) {}
    public record LinkCode(String code, Instant expiresAt) {}
    public record Exchange(@NotBlank @Size(max=128) String code, @NotNull UUID clientRequestId) {}
    public record ServerSession(String sessionToken, Session session) {}
    public record ServerHeartbeat(@NotBlank @Size(max=128) String sessionToken, @Min(1) long sequence, boolean paused) {}
    public record ServerEnd(@NotBlank @Size(max=128) String sessionToken) {}
    public record Event(@NotBlank @Size(max=128) String sessionToken, @NotNull UUID eventId,
            @NotBlank @Pattern(regexp="[A-Z][A-Z0-9_]{0,63}") String achievementKey,
            @Min(0) @Max(1000000000) long value) {}
    public record Award(String key, long value, long target, boolean unlocked, Instant unlockedAt, int xp, boolean duplicate) {}
    public record Achievement(UUID id, String key, String title, String description, int xp, String tier,
            Long target, Long value, boolean hidden, boolean unlocked, Instant unlockedAt) {}
    public record Badge(UUID id, UUID gameId, String gameTitle, String coverUrl, String kind, int xp, Instant earnedAt) {}
    public record Summary(Long xp, Integer level, Long levelStartXp, Long nextLevelXp, Long unlockedAchievements,
            Long completedGames, Long playedSeconds, Long recentPlayedSeconds, Instant lastPlayedAt, Badge featuredBadge,
            boolean progressionVisible, boolean playtimeVisible) {}
    public record GameProgress(UUID gameId, String title, String platform, String coverUrl, Integer totalAchievements,
            Integer unlockedAchievements, Integer earnedXp, Integer totalXp, Long playedSeconds,
            Long recentPlayedSeconds, Instant lastPlayedAt, Instant updatedAt) {}
    public record Page<T>(List<T> items, String nextCursor) {}
    public record Showcase(UUID badgeId) {}
    public record ShowcaseResult(UUID badgeId, long version) {}
}
