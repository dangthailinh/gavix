package com.gavix.games;

import jakarta.validation.constraints.*;
import java.util.List;
import java.util.UUID;

/** Metadata is snapshotted with each release; editing a draft cannot change a reviewed build. */
public record GamePresentation(
        @Size(max=4000) String instructions,
        @Size(max=2000) String changelog,
        @Size(max=3) List<@NotNull @Pattern(regexp="DESKTOP|MOBILE|TABLET") String> devices,
        UUID coverId,
        @Size(max=5) List<@NotNull UUID> screenshotIds) {
    public GamePresentation {
        instructions = instructions == null ? "" : instructions.strip();
        changelog = changelog == null ? "" : changelog.strip();
        devices = devices == null ? List.of() : List.copyOf(devices);
        screenshotIds = screenshotIds == null ? List.of() : List.copyOf(screenshotIds);
    }
    public static GamePresentation empty() { return new GamePresentation("", "", List.of(), null, List.of()); }
    public static GamePresentation orEmpty(GamePresentation value) { return value == null ? empty() : value; }
}
