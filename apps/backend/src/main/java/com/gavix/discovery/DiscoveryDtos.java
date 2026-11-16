package com.gavix.discovery;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class DiscoveryDtos {
    private DiscoveryDtos() {}
    public record Game(UUID id, UUID gameId, String kind, String title, String description,
            String creator, String thumbnailUrl, List<String> genres, List<String> models,
            String platform, boolean aiAssisted, boolean playInPage, String versionLabel, Long bytes, Instant publishedAt) {}
    public record Page(List<Game> items, int page, boolean hasMore) {}
}
