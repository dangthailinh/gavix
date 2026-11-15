package com.gavix.profiles;

import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.*;

public final class ProfileDtos {
    private ProfileDtos() {}
    public enum Visibility { PUBLIC, FRIENDS_ONLY, PRIVATE }
    public enum CommentPermission { DISABLED, FRIENDS_ONLY, VERIFIED_USERS }
    public enum Section { games, library, reviews, friends, followers, following, activity, comments }
    public record Identity(UUID id, String handle, String displayName, String avatarUrl) {}
    public record SectionInfo(boolean visible, Long count) {}
    public record Capabilities(boolean progression) {}
    public enum Relationship { NONE, FRIENDS, INCOMING, OUTGOING }
    public record Viewer(boolean owner, boolean canEdit, boolean canInteract, boolean canComment,
            boolean canFollow, boolean following, boolean blockedByMe, boolean interactionBlocked,
            Relationship relationship, UUID friendRequestId) {}
    public record Profile(UUID id, String handle, String displayName, String avatarUrl, String bio,
            String bannerUrl, Instant createdAt, List<Game> featuredGames, Map<Section,SectionInfo> sections,
            Capabilities capabilities, com.gavix.progression.ProgressionDtos.Summary progression, Viewer viewer) {}
    public record Settings(Visibility profileVisibility, Visibility libraryVisibility, Visibility reviewsVisibility,
            Visibility friendsVisibility, Visibility followersVisibility, Visibility followingVisibility,
            Visibility activityVisibility, Visibility commentsVisibility, CommentPermission commentPermission,
            List<UUID> featuredGameIds, String avatarUrl, String bannerUrl, boolean moderated, long version,
            Visibility progressionVisibility, Visibility playtimeVisibility, UUID featuredBadgeId) {}
    // A bean is intentional: a missing PATCH property leaves its field untouched,
    // whereas explicit JSON null invokes Nulls.FAIL. Record creator parameters conflate these.
    public static final class EditSettings {
        @JsonSetter(nulls=Nulls.FAIL) public Visibility profileVisibility;
        @JsonSetter(nulls=Nulls.FAIL) public Visibility libraryVisibility;
        @JsonSetter(nulls=Nulls.FAIL) public Visibility reviewsVisibility;
        @JsonSetter(nulls=Nulls.FAIL) public Visibility friendsVisibility;
        @JsonSetter(nulls=Nulls.FAIL) public Visibility followersVisibility;
        @JsonSetter(nulls=Nulls.FAIL) public Visibility followingVisibility;
        @JsonSetter(nulls=Nulls.FAIL) public Visibility activityVisibility;
        @JsonSetter(nulls=Nulls.FAIL) public Visibility commentsVisibility;
        @JsonSetter(nulls=Nulls.FAIL) public CommentPermission commentPermission;
        @JsonSetter(nulls=Nulls.FAIL) public Visibility progressionVisibility;
        @JsonSetter(nulls=Nulls.FAIL) public Visibility playtimeVisibility;
        @JsonSetter(nulls=Nulls.FAIL) @Size(max=6) public List<@NotNull UUID> featuredGameIds;
        public Visibility profileVisibility() {return profileVisibility;}
        public Visibility libraryVisibility() {return libraryVisibility;}
        public Visibility reviewsVisibility() {return reviewsVisibility;}
        public Visibility friendsVisibility() {return friendsVisibility;}
        public Visibility followersVisibility() {return followersVisibility;}
        public Visibility followingVisibility() {return followingVisibility;}
        public Visibility activityVisibility() {return activityVisibility;}
        public Visibility commentsVisibility() {return commentsVisibility;}
        public CommentPermission commentPermission() {return commentPermission;}
        public List<UUID> featuredGameIds() {return featuredGameIds;}
    }
    public record Page<T>(List<T> items, String nextCursor) {}
    public record Game(UUID id, String title, String platform, String coverUrl, Instant createdAt) {}
    public record Review(UUID id, UUID gameId, String gameTitle, int rating, String body, Instant createdAt) {}
    public record Person(Identity user, Instant createdAt) {}
    public record Activity(UUID id, String kind, UUID gameId, String gameTitle, Instant createdAt) {}
    public record Comment(UUID id, UUID profileId, Identity author, String body, Instant createdAt) {}
    public record CommentInput(@NotBlank @Size(max=2000) String body) {}
    public record FriendRequest(UUID id, Identity sender, Identity recipient, String state, Instant createdAt) {}
    public record FriendInput(@NotNull UUID targetUserId) {}
    public enum ReportKind { PROFILE, PROFILE_COMMENT }
    public enum ResolutionAction { HIDE, DISMISS }
    public record ReportInput(@NotNull ReportKind kind, @NotNull UUID targetId, @NotBlank @Size(max=500) String reason) {}
    public record Report(UUID id, ReportKind kind, UUID targetId, String reason, String content, String avatarUrl, String bannerUrl, boolean hidden, Instant createdAt) {}
    public record Resolution(@NotNull ResolutionAction action, @NotBlank @Size(max=500) String reason) {}
    public record Restore(@NotBlank @Size(max=500) String reason) {}
    public record Notification(String id, String kind, UUID sourceId, Identity actor, Instant createdAt, boolean read) {}
    public record Notifications(List<Notification> items, String nextCursor, long unreadCount) {}
    public record ReadNotifications(@NotBlank @Pattern(regexp="[1-9][0-9]{0,18}") String throughId) {}
}
