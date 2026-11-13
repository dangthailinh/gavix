package com.gavix.community;

import com.gavix.games.PublicGames;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.*;

public final class CommunityDtos {
    private CommunityDtos() {}
    public record ReviewInput(@Min(1) @Max(5) int rating, @NotBlank @Size(max=2000) String body) {}
    public record CommentInput(@NotBlank @Size(max=2000) String body) {}
    public record ReportInput(@Pattern(regexp="review|comment") @NotNull String kind, @NotNull UUID targetId,
                              @NotBlank @Size(max=500) String reason) {}
    public record Resolution(@NotNull Boolean hide) {}
    public record Author(UUID id,String handle,String displayName) {}
    public record Entry(UUID id,UUID gameId,Author author,Integer rating,String body,Instant createdAt) {}
    public record Page<T>(List<T> items,int page,boolean hasMore) {}
    public record Summary(long count,double average) {}
    public record State(boolean saved,boolean following,Entry myReview) {}
    public record LibraryItem(UUID gameId,String title,String platform,boolean available,Instant savedAt) {}
    public record Follow(PublicGames.Creator creator,Instant followedAt) {}
    public record Report(UUID id,String kind,UUID targetId,String reason,String body,boolean hidden,Instant createdAt) {}
}
