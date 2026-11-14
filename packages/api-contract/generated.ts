export interface paths {
    "/studio/library/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Own game only; a saved editing draft reuses the same game ID. */
        get: operations["studioGame"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/library/{id}/draft": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Own game only; a saved editing draft reuses the same game ID. */
        post: operations["studioEditGame"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/library": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Private Studio operation; scope is derived from the authenticated account. */
        get: operations["studioLibrary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/library/{id}/versions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Private Studio operation; scope is derived from the authenticated account. */
        get: operations["studioVersions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/releases/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Private Studio operation; scope is derived from the authenticated account. */
        get: operations["studioRelease"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/usage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Private Studio operation; scope is derived from the authenticated account. */
        get: operations["studioUsage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/duplicates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Private Studio operation; scope is derived from the authenticated account. */
        get: operations["studioDuplicates"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/releases/{id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Switch to an owned, previously reviewed PUBLISHED release. Compare current pointer; conflicts return CURRENT_RELEASE_CHANGED. */
        post: operations["studioActivate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Private Studio operation; scope is derived from the authenticated account. */
        get: operations["studioNotifications"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/notifications/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Private Studio operation; scope is derived from the authenticated account. */
        post: operations["studioReadNotifications"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/releases/{id}/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Private Studio operation; scope is derived from the authenticated account. */
        get: operations["studioTimeline"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/releases/{id}/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Owner or moderator only. Scanned, prepared HTML5 only. Rotates a private 15-minute capability; no-store. Assets remain denied on the public route. */
        post: operations["studioPreview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/play-preview-access/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Gateway capability check for every preview asset; denies expired/revoked/unprepared/inactive releases. */
        get: operations["checkStudioPreview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/library/{id}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Owned game only. Raw PNG/JPEG, maximum 2 MiB and 8 million pixels. Re-encoded on server; 30 images/game, 200/account. Private until referenced by a current reviewed release. */
        post: operations["studioUploadMedia"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/game-media/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Owner or image referenced by a current PUBLISHED release. Private media returns 404 to all other accounts. */
        get: operations["getGameMedia"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/games": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Verified CREATOR/ADMIN only; own drafts, 20 per page. Available even when Drive is disabled. */
        get: operations["listGameDrafts"];
        put?: never;
        /** @description Create a private metadata draft, without file bytes or publishing. Maximum 50 unsubmitted drafts per creator; games with releases do not count toward this limit. Retry with the same clientRequestId and initial metadata returns the current draft, including after edits; changed initial metadata returns 409. gameId is accepted by the existing creator/game-builds API. */
        post: operations["createGameDraft"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/games/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Owner only; another creator receives 404. */
        get: operations["getGameDraft"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** @description Atomically replace all editable metadata fields; all fields are required. Owner only. Missing version is 428; stale version is 412. Does not change immutable release snapshots, upload bytes, approve or publish a game. */
        patch: operations["updateGameDraft"];
        trace?: never;
    };
    "/auth/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAuthConfig"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/providers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listAuthProviders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/csrf": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getCsrf"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/oauth/{provider}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["startProviderLogin"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getSession"];
        put?: never;
        post?: never;
        delete: operations["logout"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMyProfile"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["updateMyProfile"];
        trace?: never;
    };
    "/me/connections": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listMyConnections"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/registrations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Duplicate public handle returns 409 HANDLE_TAKEN for any email. Duplicate email with a free handle still returns generic 202; never creates another identity. */
        post: operations["register"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/email-verifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["verifyEmail"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/verification-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestVerification"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/password-reset-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestPasswordReset"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/password-resets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["resetPassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/oauth2/providers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * @deprecated
         * @description Compatibility endpoint from the authentication branch. New clients use /auth/providers and /auth/oauth/{provider}; explicit account linking remains available here.
         */
        get: operations["listOAuthProviders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/oauth2/{provider}/authorization": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * @deprecated
         * @description Compatibility endpoint from the authentication branch. New clients use /auth/providers and /auth/oauth/{provider}; explicit account linking remains available here.
         */
        post: operations["startOAuth"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/storage/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getGameStorageConfig"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/creator/game-builds": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listOwnGameBuilds"];
        put?: never;
        /** @description Verified CREATOR/ADMIN only. clientRequestId is an idempotency key; same request must have identical metadata. Reserve quota, create private resumable session. Upload URL is a secret capability: no logging, persistence or credentials forwarding. PUT bytes directly to Google, then call complete. Metadata is immutable; upload a new version to change it. */
        post: operations["createGameBuild"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/creator/game-builds/{id}/upload-session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["resumeGameUpload"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/creator/game-builds/{id}/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["completeGameUpload"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/creator/game-builds/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["withdrawGameBuild"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/games": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listPublishedGames"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/games/{id}/download": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["downloadGame"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/game-builds": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listGameReviewQueue"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/game-builds/{id}/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description ADMIN/MODERATOR; self-review forbidden. Only scanned AWAITING_REVIEW builds. Approval queues publication; PUBLISHING is not downloadable yet. Rejection/withdrawal deletes the object asynchronously, hides it immediately, and retains quota through session expiry. */
        post: operations["reviewGameBuild"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/game-builds/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["revokeGameBuild"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/games/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getGame"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/creators/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getCreator"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/play-access/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["checkPlayable"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/library": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getLibrary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/library/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["saveGame"];
        post?: never;
        delete: operations["unsaveGame"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/games/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getGameUserState"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/games/{id}/ratings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getRatingSummary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/games/{id}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listReviews"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/games/{id}/reviews/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["writeReview"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/games/{id}/comments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listComments"];
        put?: never;
        post: operations["writeComment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/community/{kind}/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["removeOwnContent"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/following/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["followDeveloper"];
        post?: never;
        delete: operations["unfollowDeveloper"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/following": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listFollowing"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/community/reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reportContent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/community/reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listReports"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/community/reports/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["resolveReport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/overview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminOverview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listAdminUsers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/users/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminUser"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/audit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listAdminAudit"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/users/{id}/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** @description ADMIN only. USER is mandatory. Cannot edit own roles. Grants require an ACTIVE, email-verified target. Requires a reason. Serializes updates, revalidates actor, preserves the last verified active admin, increments auth/version and revokes target sessions. No-op preserves sessions and creates no audit. 409 self/ineligible/last-admin; 412 stale version; 428 missing If-Match; 422 invalid roles/reason. */
        patch: operations["updateAdminUserRoles"];
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        GamePresentation: {
            instructions: string;
            changelog: string;
            devices: ("DESKTOP" | "MOBILE" | "TABLET")[];
            /** Format: uuid */
            coverId: string | null;
            screenshotIds: string[];
        };
        StudioGame: {
            /** Format: uuid */
            gameId: string;
            title: string;
            platform: string;
            /** Format: uuid */
            draftId: string | null;
            /** Format: uuid */
            currentReleaseId: string | null;
            /** Format: uuid */
            latestReleaseId: string | null;
            state: string;
            reason: string | null;
            versions: number;
            /** Format: date-time */
            updatedAt: string;
        };
        StudioGamePage: {
            items: components["schemas"]["StudioGame"][];
            page: number;
            hasMore: boolean;
        };
        StudioUsage: {
            usedBytes: number;
            quotaBytes: number;
            cleanupBytes: number;
            mediaBytes: number;
            pendingUploads: number;
            maxPending: number;
        };
        StudioEvent: {
            id: string;
            /** Format: uuid */
            releaseId: string;
            /** Format: uuid */
            gameId: string;
            title: string;
            versionLabel: string;
            state: string;
            reason: string | null;
            /** Format: date-time */
            createdAt: string;
            read: boolean;
        };
        StudioEvents: {
            items: components["schemas"]["StudioEvent"][];
            unreadCount: number;
            hasMore: boolean;
        };
        StudioPreview: {
            playUrl: string;
            /** Format: date-time */
            expiresAt: string;
        };
        StudioMedia: {
            /** Format: uuid */
            id: string;
            url: string;
        };
        AdminUser: {
            /** Format: uuid */
            id: string;
            email: string | null;
            emailVerified: boolean;
            handle: string;
            displayName: string;
            /** @enum {string} */
            status: "ACTIVE" | "SUSPENDED" | "DELETION_PENDING" | "ANONYMIZED";
            roles: ("USER" | "CREATOR" | "MODERATOR" | "ADMIN")[];
            /** Format: date-time */
            createdAt: string;
            /** Format: int64 */
            version: number;
        };
        AdminRoleEdit: {
            roles: ("USER" | "CREATOR" | "MODERATOR" | "ADMIN")[];
            reason: string;
        };
        AdminOverview: {
            /** Format: int64 */
            totalUsers: number;
            /** Format: int64 */
            activeUsers: number;
            /** Format: int64 */
            creators: number;
            /** Format: int64 */
            moderators: number;
            /** Format: int64 */
            administrators: number;
        };
        AdminAudit: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            actorId: string | null;
            /** Format: uuid */
            targetId: string | null;
            actorHandle: string;
            targetHandle: string;
            previousRoles: string[];
            newRoles: string[];
            reason: string;
            /** Format: date-time */
            createdAt: string;
        };
        AdminUsers: {
            items: components["schemas"]["AdminUser"][];
            page: number;
            pageSize: number;
            hasMore: boolean;
        };
        AdminAuditPage: {
            items: components["schemas"]["AdminAudit"][];
            page: number;
            pageSize: number;
            hasMore: boolean;
        };
        DraftMetadata: {
            presentation?: components["schemas"]["GamePresentation"];
            title: string;
            description: string;
            /** @enum {string} */
            category: "action" | "adventure" | "puzzle" | "casual" | "simulation";
            /** @enum {string} */
            platform: "WINDOWS" | "LINUX" | "MACOS" | "HTML5";
            aiAssisted: boolean;
            /** @description Selected categories; category equals the first item. Legacy release requests may omit this field (defaults to [category]). */
            categories: ("action" | "adventure" | "puzzle" | "casual" | "simulation")[];
        };
        CreateGameDraft: {
            /** Format: uuid */
            clientRequestId: string;
            metadata: components["schemas"]["DraftMetadata"];
        };
        GameDraft: {
            presentation?: components["schemas"]["GamePresentation"];
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            gameId: string;
            title: string;
            description: string;
            /** @enum {string} */
            category: "action" | "adventure" | "puzzle" | "casual" | "simulation";
            /** @enum {string} */
            platform: "WINDOWS" | "LINUX" | "MACOS" | "HTML5";
            aiAssisted: boolean;
            /** Format: int64 */
            version: number;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            /** @description Selected categories; category equals the first item. Legacy release requests may omit this field (defaults to [category]). */
            categories: ("action" | "adventure" | "puzzle" | "casual" | "simulation")[];
        };
        GameDraftPage: {
            items: components["schemas"]["GameDraft"][];
            page: number;
            hasMore: boolean;
        };
        AuthConfig: {
            passwordEnabled: boolean;
            turnstileSiteKey: string | null;
        };
        Account: {
            /** Format: uuid */
            id: string;
            handle: string;
            displayName: string;
            bio: string;
            /** @enum {string} */
            locale: "vi" | "en";
            /** Format: date-time */
            createdAt: string;
            version: number;
            /** Format: email */
            email: string | null;
            emailVerified: boolean;
            roles: ("USER" | "CREATOR" | "MODERATOR" | "ADMIN")[];
            /** @enum {string} */
            status: "ACTIVE" | "SUSPENDED" | "DELETION_PENDING" | "ANONYMIZED";
        };
        ProfileEdit: {
            handle: string;
            /** @description Must not consist only of whitespace */
            displayName: string;
            bio?: string | null;
            /** @enum {string} */
            locale: "vi" | "en";
        };
        /** Format: email */
        Email: string;
        /** @enum {string} */
        Locale: "vi" | "en";
        Password: string;
        Token: string;
        Registration: {
            email: components["schemas"]["Email"];
            password: components["schemas"]["Password"];
            handle: string;
            locale: components["schemas"]["Locale"];
        };
        UserPrivate: components["schemas"]["Account"];
        Provider: {
            /** @enum {string} */
            id: "google" | "github";
            enabled: boolean;
        };
        Session: {
            authenticated: boolean;
            user: components["schemas"]["Account"] | null;
        };
        Connection: {
            /** @enum {string} */
            provider: "google" | "github";
            /** Format: date-time */
            connectedAt: string;
        };
        GameStorageConfig: {
            enabled: boolean;
            scanEnabled: boolean;
            maxFileBytes: number;
            userQuotaBytes: number;
            maxPending: number;
            html5Enabled: boolean;
        };
        CreateGameRelease: {
            /** @description Relative HTML entry chosen by the creator; names are retained. Null selects root index or the sole HTML file. */
            entryPoint?: string | null;
            presentation?: components["schemas"]["GamePresentation"];
            /** Format: uuid */
            clientRequestId: string;
            /** Format: uuid */
            gameId?: string;
            title: string;
            description: string;
            /** @enum {string} */
            category: "action" | "adventure" | "puzzle" | "casual" | "simulation";
            /** @enum {string} */
            platform: "WINDOWS" | "LINUX" | "MACOS" | "HTML5";
            aiAssisted: boolean;
            versionLabel: string;
            fileName: string;
            /** Format: int64 */
            bytes: number;
            sha256: string;
            /** @description Selected categories; category equals the first item. Legacy release requests may omit this field (defaults to [category]). */
            categories?: ("action" | "adventure" | "puzzle" | "casual" | "simulation")[];
        };
        GameRelease: {
            /** Format: date-time */
            updatedAt?: string;
            htmlReady?: boolean;
            jobStage?: string | null;
            /** Format: date-time */
            processingStartedAt?: string | null;
            /** Format: date-time */
            nextAttemptAt?: string;
            attempts?: number;
            reviewNote?: string | null;
            /** @description Relative HTML entry chosen by the creator; names are retained. Null selects root index or the sole HTML file. */
            entryPoint?: string | null;
            presentation?: components["schemas"]["GamePresentation"];
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            gameId: string;
            title: string;
            description: string;
            /** @enum {string} */
            category: "action" | "adventure" | "puzzle" | "casual" | "simulation";
            /** @enum {string} */
            platform: "WINDOWS" | "LINUX" | "MACOS" | "HTML5";
            aiAssisted: boolean;
            versionLabel: string;
            fileName: string;
            /** Format: int64 */
            bytes: number;
            sha256: string;
            /** @enum {string} */
            state: "CREATING" | "UPLOADING" | "QUEUED" | "SCANNING" | "AWAITING_REVIEW" | "PUBLISHING" | "PUBLISHED" | "REJECTED" | "DELETE_PENDING" | "DELETED";
            reason: string | null;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            expiresAt: string;
            /** @description Selected categories; category equals the first item. Legacy release requests may omit this field (defaults to [category]). */
            categories: ("action" | "adventure" | "puzzle" | "casual" | "simulation")[];
        };
        GameUploadTicket: {
            release: components["schemas"]["GameRelease"];
            /**
             * Format: uri
             * @description Short-lived secret capability. In-memory only; never log or persist in browser storage.
             */
            uploadUrl: string;
        };
        GameReleasePage: {
            items: components["schemas"]["GameRelease"][];
            page: number;
            hasMore: boolean;
        };
        ReviewGameRelease: {
            note?: string | null;
            approve: boolean;
        };
        PublicCreator: {
            /** Format: uuid */
            id: string;
            handle: string;
            displayName: string;
            bio: string;
        };
        GameDetail: {
            release: components["schemas"]["GameRelease"];
            creator: components["schemas"]["PublicCreator"];
            /** Format: uri */
            playUrl: string | null;
        };
        CommunityAuthor: {
            /** Format: uuid */
            id: string;
            handle: string;
            displayName: string;
        };
        CommunityEntry: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            gameId: string;
            author: components["schemas"]["CommunityAuthor"];
            rating: number | null;
            body: string;
            /** Format: date-time */
            createdAt: string;
        };
        ReviewInput: {
            rating: number;
            body: string;
        };
        CommentInput: {
            body: string;
        };
        RatingSummary: {
            count: number;
            average: number;
        };
        GameUserState: {
            saved: boolean;
            following: boolean;
            myReview: components["schemas"]["CommunityEntry"] | null;
        };
        LibraryItem: {
            /** Format: uuid */
            gameId: string;
            title: string;
            platform: string;
            available: boolean;
            /** Format: date-time */
            savedAt: string;
        };
        DeveloperFollow: {
            creator: components["schemas"]["PublicCreator"];
            /** Format: date-time */
            followedAt: string;
        };
        CommunityReport: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            kind: "review" | "comment";
            /** Format: uuid */
            targetId: string;
            reason: string;
            body: string;
            hidden: boolean;
            /** Format: date-time */
            createdAt: string;
        };
        CommunityReportInput: {
            /** @enum {string} */
            kind: "review" | "comment";
            /** Format: uuid */
            targetId: string;
            reason: string;
        };
        ReportResolution: {
            hide: boolean;
        };
        CommunityPage: {
            items: components["schemas"]["CommunityEntry"][];
            page: number;
            hasMore: boolean;
        };
        LibraryPage: {
            items: components["schemas"]["LibraryItem"][];
            page: number;
            hasMore: boolean;
        };
        FollowingPage: {
            items: components["schemas"]["DeveloperFollow"][];
            page: number;
            hasMore: boolean;
        };
        ReportPage: {
            items: components["schemas"]["CommunityReport"][];
            page: number;
            hasMore: boolean;
        };
    };
    responses: {
        /** @description Stable code and HTTP status; additional ProblemDetail properties may be present */
        Problem: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": {
                    code: string;
                    status: number;
                    title?: string;
                };
            };
        };
        /** @description Current profile with strong version ETag, private no-store */
        Profile: {
            headers: {
                /** @description Quoted numeric version */
                ETag?: string;
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["Account"];
            };
        };
        /** @description Generic response regardless of whether the email exists. */
        CheckEmail: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    messageCode: "CHECK_EMAIL";
                };
            };
        };
        /** @description Authenticated user; login rotates the HttpOnly session cookie. */
        User: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["UserPrivate"];
            };
        };
        /**
         * @description 400 invalid JSON/unknown fields; 401 unauthenticated/invalid credentials;
         *     403 CSRF/Origin/access denied; 404 disabled provider; 409 OAuth conflict;
         *     422 validation or invalid/expired token; 429 rate limit; 503 dependency failure.
         */
        Error: {
            headers: {
                /** @description Seconds until retry for 429/503. */
                "Retry-After"?: string;
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": {
                    /** Format: uri */
                    type: string;
                    title: string;
                    status: number;
                    detail: string;
                    instance: string;
                    code: string;
                    /** Format: uuid */
                    requestId: string;
                    errors?: Record<string, never>[];
                };
            };
        };
    };
    parameters: {
        /** @description Fresh Turnstile token. Actions register, login, verify_email or reset_password respectively. 403 CHALLENGE_REQUIRED/CHALLENGE_FAILED; 503 CHALLENGE_UNAVAILABLE. Obtain a new token after every attempt. Origin and CSRF remain required. */
        Turnstile: string;
        /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
        Csrf: string;
        Origin: string;
    };
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    studioGame: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StudioGame"];
                };
            };
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
        };
    };
    studioEditGame: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameDraft"];
                };
            };
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
        };
    };
    studioLibrary: {
        parameters: {
            query?: {
                page?: number;
                q?: string;
                filter?: "all" | "draft" | "processing" | "published" | "attention";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StudioGamePage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    studioVersions: {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameReleasePage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    studioRelease: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameRelease"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    studioUsage: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StudioUsage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    studioDuplicates: {
        parameters: {
            query: {
                sha256: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameRelease"][];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    studioActivate: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: uuid */
                    expectedCurrentReleaseId: string | null;
                };
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameRelease"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    studioNotifications: {
        parameters: {
            query?: {
                before?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StudioEvents"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    studioReadNotifications: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    throughId: string;
                };
            };
        };
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    studioTimeline: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StudioEvent"][];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    studioPreview: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StudioPreview"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    checkStudioPreview: {
        parameters: {
            query?: never;
            header?: {
                "X-Gavix-Preview-Token"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    studioUploadMedia: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "image/png": string;
                "image/jpeg": string;
            };
        };
        responses: {
            /** @description Success */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StudioMedia"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getGameMedia: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/png": string;
                    "image/jpeg": string;
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    listGameDrafts: {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Private draft metadata. Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameDraftPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    createGameDraft: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateGameDraft"];
            };
        };
        responses: {
            /** @description Private draft metadata. Cache-Control: no-store. */
            201: {
                headers: {
                    /** @description Quoted version for If-Match. */
                    ETag?: string;
                    Location?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameDraft"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getGameDraft: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Private draft metadata. Cache-Control: no-store. */
            200: {
                headers: {
                    /** @description Quoted version for If-Match. */
                    ETag?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameDraft"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    updateGameDraft: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
                "If-Match": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DraftMetadata"];
            };
        };
        responses: {
            /** @description Private draft metadata. Cache-Control: no-store. */
            200: {
                headers: {
                    /** @description Quoted version for If-Match. */
                    ETag?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameDraft"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getAuthConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Runtime capability and public site key only; never the secret key. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AuthConfig"];
                };
            };
            default: components["responses"]["Error"];
        };
    };
    listAuthProviders: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Provider configuration status, never credentials */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Provider"][];
                };
            };
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getCsrf: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Masked CSRF token bound to HttpOnly session */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        headerName: string;
                        token: string;
                    };
                };
            };
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    startProviderLogin: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path: {
                provider: "google" | "github";
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description en or vi; other values default to vi */
                    locale?: string | null;
                    /** @description Allowlisted path or account fallback */
                    returnTo?: string | null;
                };
            };
        };
        responses: {
            /** @description Navigate browser to same-origin authorization URL */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        authorizationUrl: string;
                    };
                };
            };
            400: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getSession: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Anonymous or authenticated session; no-store */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Session"];
                };
            };
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    logout: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Session invalidated; also succeeds for an anonymous session with valid CSRF. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getMyProfile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["Profile"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    updateMyProfile: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                "If-Match": string;
                Origin: components["parameters"]["Origin"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProfileEdit"];
            };
        };
        responses: {
            200: components["responses"]["Profile"];
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    listMyConnections: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Connected providers, without identifiers or credentials */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Connection"][];
                };
            };
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    register: {
        parameters: {
            query?: never;
            header: {
                /** @description Fresh Turnstile token. Actions register, login, verify_email or reset_password respectively. 403 CHALLENGE_REQUIRED/CHALLENGE_FAILED; 503 CHALLENGE_UNAVAILABLE. Obtain a new token after every attempt. Origin and CSRF remain required. */
                "X-Turnstile-Token": components["parameters"]["Turnstile"];
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Registration"];
            };
        };
        responses: {
            202: components["responses"]["CheckEmail"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
            default: components["responses"]["Error"];
        };
    };
    login: {
        parameters: {
            query?: never;
            header: {
                /** @description Fresh Turnstile token. Actions register, login, verify_email or reset_password respectively. 403 CHALLENGE_REQUIRED/CHALLENGE_FAILED; 503 CHALLENGE_UNAVAILABLE. Obtain a new token after every attempt. Origin and CSRF remain required. */
                "X-Turnstile-Token": components["parameters"]["Turnstile"];
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    email: components["schemas"]["Email"];
                    password: string;
                };
            };
        };
        responses: {
            200: components["responses"]["User"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
            default: components["responses"]["Error"];
        };
    };
    verifyEmail: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    token: components["schemas"]["Token"];
                };
            };
        };
        responses: {
            /** @description Email verified. Token consumed once. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
            default: components["responses"]["Error"];
        };
    };
    requestVerification: {
        parameters: {
            query?: never;
            header: {
                /** @description Fresh Turnstile token. Actions register, login, verify_email or reset_password respectively. 403 CHALLENGE_REQUIRED/CHALLENGE_FAILED; 503 CHALLENGE_UNAVAILABLE. Obtain a new token after every attempt. Origin and CSRF remain required. */
                "X-Turnstile-Token": components["parameters"]["Turnstile"];
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: components["responses"]["CheckEmail"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
            default: components["responses"]["Error"];
        };
    };
    requestPasswordReset: {
        parameters: {
            query?: never;
            header: {
                /** @description Fresh Turnstile token. Actions register, login, verify_email or reset_password respectively. 403 CHALLENGE_REQUIRED/CHALLENGE_FAILED; 503 CHALLENGE_UNAVAILABLE. Obtain a new token after every attempt. Origin and CSRF remain required. */
                "X-Turnstile-Token": components["parameters"]["Turnstile"];
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    email: components["schemas"]["Email"];
                    locale: components["schemas"]["Locale"];
                };
            };
        };
        responses: {
            202: components["responses"]["CheckEmail"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
            default: components["responses"]["Error"];
        };
    };
    resetPassword: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    token: components["schemas"]["Token"];
                    newPassword: components["schemas"]["Password"];
                };
            };
        };
        responses: {
            /** @description Password changed; all account sessions revoked. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
            default: components["responses"]["Error"];
        };
    };
    listOAuthProviders: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Only providers with complete server credentials are returned. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        providers: ("google" | "github")[];
                    };
                };
            };
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    startOAuth: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path: {
                provider: "google" | "github";
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    locale: components["schemas"]["Locale"];
                    /** @default false */
                    link?: boolean;
                };
            };
        };
        responses: {
            /** @description Same-origin URL to initiate provider authorization. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        authorizationUrl: string;
                    };
                };
            };
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
            default: components["responses"]["Error"];
        };
    };
    getGameStorageConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameStorageConfig"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    listOwnGameBuilds: {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameReleasePage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    createGameBuild: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateGameRelease"];
            };
        };
        responses: {
            /** @description Success */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameUploadTicket"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    resumeGameUpload: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameUploadTicket"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    completeGameUpload: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameRelease"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    withdrawGameBuild: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    listPublishedGames: {
        parameters: {
            query?: {
                page?: number;
                q?: string;
                category?: string;
                type?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameReleasePage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    downloadGame: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Official Google Drive download page; no binary proxy. Link is public and shareable after approval. */
            302: {
                headers: {
                    Location?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    listGameReviewQueue: {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameReleasePage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    reviewGameBuild: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewGameRelease"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameRelease"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    revokeGameBuild: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getGame: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameDetail"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getCreator: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicCreator"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    checkPlayable: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getLibrary: {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    saveGame: {
        parameters: {
            query?: never;
            header: {
                "X-CSRF-TOKEN": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    unsaveGame: {
        parameters: {
            query?: never;
            header: {
                "X-CSRF-TOKEN": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getGameUserState: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameUserState"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getRatingSummary: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatingSummary"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    listReviews: {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CommunityPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    writeReview: {
        parameters: {
            query?: never;
            header: {
                "X-CSRF-TOKEN": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewInput"];
            };
        };
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    listComments: {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CommunityPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    writeComment: {
        parameters: {
            query?: never;
            header: {
                "X-CSRF-TOKEN": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CommentInput"];
            };
        };
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    removeOwnContent: {
        parameters: {
            query?: never;
            header: {
                "X-CSRF-TOKEN": string;
            };
            path: {
                kind: "review" | "comment";
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    followDeveloper: {
        parameters: {
            query?: never;
            header: {
                "X-CSRF-TOKEN": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    unfollowDeveloper: {
        parameters: {
            query?: never;
            header: {
                "X-CSRF-TOKEN": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    listFollowing: {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FollowingPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    reportContent: {
        parameters: {
            query?: never;
            header: {
                "X-CSRF-TOKEN": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CommunityReportInput"];
            };
        };
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    listReports: {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReportPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    resolveReport: {
        parameters: {
            query?: never;
            header: {
                "X-CSRF-TOKEN": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReportResolution"];
            };
        };
        responses: {
            /** @description Success */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    getAdminOverview: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Admin-only response. User detail and role updates include a quoted version ETag. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminOverview"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    listAdminUsers: {
        parameters: {
            query?: {
                page?: number;
                q?: string;
                role?: "" | "USER" | "CREATOR" | "MODERATOR" | "ADMIN";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Admin-only response. User detail and role updates include a quoted version ETag. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminUsers"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    getAdminUser: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Admin-only response. User detail and role updates include a quoted version ETag. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminUser"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    listAdminAudit: {
        parameters: {
            query?: {
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Admin-only response. User detail and role updates include a quoted version ETag. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminAuditPage"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
    updateAdminUserRoles: {
        parameters: {
            query?: never;
            header: {
                "If-Match": string;
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AdminRoleEdit"];
            };
        };
        responses: {
            /** @description Admin-only response. User detail and role updates include a quoted version ETag. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminUser"];
                };
            };
            default: components["responses"]["Problem"];
        };
    };
}
