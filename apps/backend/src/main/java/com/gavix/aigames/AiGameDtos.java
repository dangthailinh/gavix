package com.gavix.aigames;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class AiGameDtos {
    private AiGameDtos() {}
    public record Source(String source, String sourceId, String sourceUrl) {}
    public record Game(UUID id, String title, String description, String creator, String creatorUrl,
            String playUrl, String embedUrl, String thumbnailUrl, List<String> genres, List<String> models, List<String> languages,
            String accessStatus, String embedStatus, List<String> embedOrigins, String checkReason,
            Instant checkedAt, String visibility, long version, List<Source> sources) {}
    public record Page(List<Game> items, int page, boolean hasMore) {}
    public record Job(UUID id, String source, String state, int added, int updated, int excluded, int errors,
            int total, int completed, Instant createdAt, Instant finishedAt, List<String> errorCodes) {}
    public record Jobs(List<Job> items) {}
    public record Import(String source) {}
    public record Edit(String title, String description, List<String> genres) {}
    public record Decision(boolean playedSuccessfully, String testedUrl, String note) {}
    public record Policy(List<String> origins, String playUrl, long version) {}
    public record Audit(UUID id, String action, String note, Instant createdAt) {}
    public record History(List<Audit> items) {}
}
