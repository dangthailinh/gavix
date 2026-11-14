package com.gavix.games;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class DraftDtos {
    private DraftDtos() {}

    public record Metadata(
            @NotBlank @Size(min=2, max=80) String title,
            @NotBlank @Size(min=10, max=2000) String description,
            @NotNull @Pattern(regexp="action|adventure|puzzle|casual|simulation") String category,
            @NotNull @Pattern(regexp="WINDOWS|LINUX|MACOS|HTML5") String platform,
            @NotNull Boolean aiAssisted,
            @NotNull @Size(min=1, max=5) List<@NotNull @Pattern(regexp="action|adventure|puzzle|casual|simulation") String> categories,
            @Valid GamePresentation presentation) {
        public Metadata(String title, String description, String category, String platform, Boolean aiAssisted, List<String> categories) {
            this(title,description,category,platform,aiAssisted,categories,null);
        }
    }

    public record Create(@NotNull UUID clientRequestId, @NotNull @Valid Metadata metadata) {}
    public record Draft(UUID id, UUID gameId, String title, String description, String category,
                        String platform, boolean aiAssisted, List<String> categories, long version, Instant createdAt, Instant updatedAt,
                        GamePresentation presentation) {}
    public record Page(List<Draft> items, int page, boolean hasMore) {}
}
