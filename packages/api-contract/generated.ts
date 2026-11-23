export interface paths {
    "/auth/desktop/grants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Issue a single-use two-minute grant bound to the browser account and an S256 challenge. */
        post: operations["createDesktopGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/desktop/exchange": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Exchange the code and verifier for an independent desktop cookie session. */
        post: operations["exchangeDesktopGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/desktop/packages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description List current reviewed HTML5 releases with a verified distribution copy. */
        get: operations["listDesktopPackages"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/desktop/packages/{id}/ticket": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Issue an expiring private object URL for an eligible release. */
        get: operations["getDesktopPackageTicket"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/game-builds/{id}/desktop": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Confirm an offline test and enqueue distribution of a published release. */
        post: operations["approveDesktopDistribution"];
        /** @description Stop issuing tickets and enqueue removal of the distribution copy. */
        delete: operations["revokeDesktopDistribution"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/discovery/games": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Unified public catalog of published releases and verified external games. Hidden, unreviewed and disabled external games are excluded. No-store. */
        get: operations["discoverGames"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ai-games": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        get: operations["aiGames"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ai-games/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        get: operations["aiGame"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ai-games/{id}/embed-policy": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        get: operations["aiGameEmbedPolicy"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/ai-games": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        get: operations["adminAiGames"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/ai-games/imports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        get: operations["aiGameImports"];
        put?: never;
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        post: operations["startAiGameImport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/ai-games/imports/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        get: operations["aiGameImport"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/ai-games/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        get: operations["adminAiGame"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        patch: operations["editAiGame"];
        trace?: never;
    };
    "/admin/ai-games/{id}/embed-policy": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        get: operations["previewAiGamePolicy"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/ai-games/{id}/audit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        get: operations["aiGameHistory"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/ai-games/{id}/check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        post: operations["checkAiGame"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/ai-games/{id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        post: operations["publishAiGame"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/ai-games/{id}/hide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description External browser game metadata only. Feature gated; no executable files stored. Responses are no-store. */
        post: operations["hideAiGame"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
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
    "/profiles/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Public base identity. Details and counts depend on visibility, friendship and blocks. Hidden sections have visible=false and count=null. Moderated/inactive/missing profiles return 404 to other users. Progression metrics follow independent progression/playtime privacy. */
        get: operations["publicProfile"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/by-handle/{handle}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        get: operations["publicProfileByHandle"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{id}/games": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Visibility checked before counting and pagination. 403 PROFILE_SECTION_PRIVATE when hidden. Only currently available content is returned; activity also applies library/review section privacy. */
        get: operations["profileGames"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{id}/library": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Visibility checked before counting and pagination. 403 PROFILE_SECTION_PRIVATE when hidden. Only currently available content is returned; activity also applies library/review section privacy. */
        get: operations["profileLibrary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{id}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Visibility checked before counting and pagination. 403 PROFILE_SECTION_PRIVATE when hidden. Only currently available content is returned; activity also applies library/review section privacy. */
        get: operations["profileReviews"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{id}/friends": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Visibility checked before counting and pagination. 403 PROFILE_SECTION_PRIVATE when hidden. Only currently available content is returned; activity also applies library/review section privacy. */
        get: operations["profileFriends"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{id}/followers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Visibility checked before counting and pagination. 403 PROFILE_SECTION_PRIVATE when hidden. Only currently available content is returned; activity also applies library/review section privacy. */
        get: operations["profileFollowers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{id}/following": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Visibility checked before counting and pagination. 403 PROFILE_SECTION_PRIVATE when hidden. Only currently available content is returned; activity also applies library/review section privacy. */
        get: operations["profileFollowing"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{id}/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Visibility checked before counting and pagination. 403 PROFILE_SECTION_PRIVATE when hidden. Only currently available content is returned; activity also applies library/review section privacy. */
        get: operations["profileActivity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{id}/comments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Visibility checked before counting and pagination. 403 PROFILE_SECTION_PRIVATE when hidden. Only currently available content is returned; activity also applies library/review section privacy. */
        get: operations["profileComments"];
        put?: never;
        /** @description Verified account and visible comment section required. Applies commentPermission and blocks. Plain text, no HTML rendering. Owner may comment when FRIENDS_ONLY, but DISABLED denies everyone. */
        post: operations["createProfileComment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/profile-settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        get: operations["profileSettings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** @description Partial update; omitted fields stay unchanged, explicit null and unknown fields are rejected. Empty featuredGameIds clears the showcase. At most six unique published game IDs. Shares ETag with /me and media edits. Moderated profiles cannot edit until restored. */
        patch: operations["editProfileSettings"];
        trace?: never;
    };
    "/me/profile-media/{slot}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** @description Raw PNG/JPEG, at most 2 MiB, 4096 per dimension, 8 million pixels. Decoded and re-encoded; replaces the slot and revokes the old URL. No external URL fetching. */
        put: operations["putProfileMedia"];
        post?: never;
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        delete: operations["deleteProfileMedia"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profile-media/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Only a currently attached image. Avatar is public unless moderated/inactive; banner follows profile visibility. no-store and nosniff. Unavailable images return 404. */
        get: operations["profileMedia"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/friend-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        get: operations["profileFriendRequests"];
        put?: never;
        /** @description Verified account required. Duplicate outgoing pending request returns the existing request (200); reverse pending request returns 409 INCOMING_FRIEND_REQUEST_EXISTS. Self invite 422; existing friends 409; blocked interaction 403. */
        post: operations["sendProfileFriendRequest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/friend-requests/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        delete: operations["cancelProfileFriendRequest"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/friend-requests/{id}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        post: operations["acceptProfileFriendRequest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/friend-requests/{id}/decline": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        post: operations["declineProfileFriendRequest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/friends": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        get: operations["myProfileFriends"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/friends/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        delete: operations["deleteProfileFriend"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/blocks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        get: operations["profileBlocks"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/blocks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** @description Active account required, verification not required. Atomically removes friendship, pending requests and follows in both directions and suppresses notifications between the pair. Prevents future interaction in either direction. */
        put: operations["blockProfileUser"];
        post?: never;
        /** @description Idempotent. Removes only the current user block; never restores previous relationships. */
        delete: operations["unblockProfileUser"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profile-comments/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** @description Author or profile owner may soft-delete. Hidden content cannot reappear through editing; related notification is suppressed. */
        delete: operations["deleteProfileComment"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profile-reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        post: operations["reportProfileContent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/profile-reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description MODERATOR or ADMIN only. Separate queue from legacy game review/comment reports. */
        get: operations["profileModerationReports"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/profile-reports/{id}/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description MODERATOR or ADMIN only. HIDE prevents reappearance through profile edits and sanitizes legacy public attribution. DISMISS keeps content. Resolution is audited and closes all pending reports for the target. */
        post: operations["resolveProfileReport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/profiles/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        post: operations["restoreProfile"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/profile-notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Private notifications filtered for hidden/deleted/blocked actors and comments. cursor is a decimal notification ID; IDs are strings to preserve bigint precision. Polling only, independent of Studio notifications. */
        get: operations["profileNotifications"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/profile-notifications/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Profile API. Owner is derived from the session. Public projections never include private account fields. */
        post: operations["readProfileNotifications"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/profile-reports/{id}/media/{slot}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description MODERATOR/ADMIN only. Inspect the current avatar or banner of a reported profile, including private or moderated images. No-store; separate from the public media authorization. */
        get: operations["profileReportMedia"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{user}/progression": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Privacy-filtered totals for current published HTML5 games only. Stored PC history is excluded. Level = floor(XP / 1000) + 1. Recent time covers today and the previous 13 UTC dates. */
        get: operations["profileProgression"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{user}/progression/games": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Visibility filters apply before stable timestamp/UUID pagination. Private values are null. */
        get: operations["profileGameProgress"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{user}/progression/games/{game}/achievements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description At most 100 achievements. Hidden titles, keys, descriptions and progress are redacted until unlocked. Profile progression privacy applies. */
        get: operations["profileAchievements"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/profiles/{user}/badges": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["profileBadges"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/games/{game}/achievements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description Published HTML5 public catalog, at most 100 definitions. Hidden achievements are redacted. No player progress. */
        get: operations["gameAchievementCatalog"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/featured-badge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** @description Only an earned badge from a currently published game; null removes showcase. Shares users.lock_version with all profile edits. Session mutations require the platform Origin and CSRF header. */
        put: operations["setFeaturedBadge"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/play-sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description At most one active session per account. New sessions are WEB only. Legacy SERVER sessions may be listed so the owner can explicitly end them. */
        get: operations["activePlaySessions"];
        put?: never;
        /** @description ACTIVE verified account and published playable HTML5 release. Bound to current browser login. Idempotent clientRequestId. Maximum 4 hours. Session mutations require the platform Origin and CSRF header. */
        post: operations["startWebPlaySession"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/play-sessions/{id}/heartbeat": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Call every 30 seconds while playing; paused=true when hidden. Sequential counter, duplicate counter credits no extra time. Server-clock gaps over 90s and paused intervals credit zero. Never accepts total playtime. Session mutations require the platform Origin and CSRF header. */
        post: operations["webPlayHeartbeat"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/play-sessions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** @description Owner may revoke either WEB or SERVER session. No additional time is credited on end. Session mutations require the platform Origin and CSRF header. */
        delete: operations["stopPlaySession"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/games/{game}/play-link": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description ACTIVE verified player with a live WEB session for this playable HTML5 game creates a 5-minute single-use code for game-server achievements. No live WEB session returns 409 WEB_PLAY_SESSION_REQUIRED; PC returns 403 PROGRESSION_WEB_ONLY. Playtime does not require a code. No arbitrary player ID accepted. Session mutations require the platform Origin and CSRF header. */
        post: operations["createGameLinkCode"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/games/{game}/progression": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** @description ACTIVE verified CREATOR/ADMIN owner of an HTML5 game only. Secret is never returned here. */
        get: operations["studioProgressionCatalog"];
        /** @description Draft replacement, at most 100 entries and 1000 XP; stable unique keys. PLAYTIME target is seconds. Published conditions and XP are immutable. Session mutations require the platform Origin and CSRF header. */
        put: operations["saveAchievementCatalog"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** @description Pause or resume ingestion without deleting earned history. Session mutations require the platform Origin and CSRF header. */
        patch: operations["setProgressionEnabled"];
        trace?: never;
    };
    "/studio/games/{game}/progression/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Requires published game and exactly 1000 XP total. Unlocking every definition grants one completion badge plus 250 XP. Session mutations require the platform Origin and CSRF header. */
        post: operations["publishAchievementCatalog"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/studio/games/{game}/progression/server-key": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Returns secret once. Store securely on game server. Rotation increments catalog version and revokes previous key and its sessions. Session mutations require the platform Origin and CSRF header. */
        post: operations["rotateGameServerKey"];
        /** @description Session mutations require the platform Origin and CSRF header. */
        delete: operations["revokeGameServerKey"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/game-services/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Attach event credentials to an existing live WEB session for this playable HTML5 game using a one-use player code. No such session returns 409 WEB_PLAY_SESSION_REQUIRED; PC returns 403 PROGRESSION_WEB_ONLY. Never creates a standalone server clock. Lost exchange responses require a new code. Tokens bind game/key/player auth version. Browser logout/expiry revokes attached credentials. */
        post: operations["exchangeGameLink"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/game-services/heartbeat": {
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
         * @description PC/server-managed playtime is deferred. This route records no time. Attached WEB sessions return 409 WEB_SESSION_MANAGED; only their browser may advance the clock. PC and legacy standalone sessions return 403 PROGRESSION_WEB_ONLY.
         */
        post: operations["gameServerHeartbeat"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/game-services/end": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["gameServerEnd"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/game-services/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** @description Only active HTML5 WEB sessions accept absolute monotonic progress for GAME_EVENT rules; platform PLAYTIME rules rejected. PC and standalone SERVER sessions return 403 PROGRESSION_WEB_ONLY. Idempotent game/player/event UUID. Reused ID with different key/value returns 409. XP and badges awarded once by platform. */
        post: operations["gameServerAchievementEvent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        DesktopPackageManifest: {
            /** Format: uuid */
            gameId: string;
            /** Format: uuid */
            releaseId: string;
            title: string;
            versionLabel: string;
            bytes: number;
            sha256: string;
            entryPoint: string;
            etag: string;
        };
        DesktopPackagePage: {
            items: components["schemas"]["DesktopPackageManifest"][];
            hasMore: boolean;
        };
        DesktopPackageTicket: {
            manifest: components["schemas"]["DesktopPackageManifest"];
            /** Format: uri */
            url: string;
            expiresIn: number;
        };
        /** @description Stable source identity independent of the local Windows library ID. Only HTML5 releases can have an offline distribution. */
        DesktopGameSource: components["schemas"]["DesktopY8Source"] | components["schemas"]["DesktopAiSource"] | components["schemas"]["DesktopHtml5Source"];
        /**
         * @example {
         *       "kind": "Y8",
         *       "sourceId": "animal_jigsaw_puzzle",
         *       "width": 1280,
         *       "height": 720
         *     }
         */
        DesktopY8Source: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "Y8";
            sourceId: string;
            width: number;
            height: number;
        };
        /**
         * @example {
         *       "kind": "AI",
         *       "gameId": "66048715-03e3-4270-b401-1d38a869c3e8"
         *     }
         */
        DesktopAiSource: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "AI";
            /**
             * Format: uuid
             * @description Published GAVIX AI catalog ID. Resolve the current play policy before each launch.
             */
            gameId: string;
        };
        /**
         * @example {
         *       "kind": "HTML5",
         *       "gameId": "b4097dcc-7fe8-4651-bdab-4dc72fafed01",
         *       "releaseId": "a55591f2-1e33-49ab-ad56-caa3fd42ddef",
         *       "distribution": {
         *         "state": "DISTRIBUTING"
         *       }
         *     }
         */
        DesktopHtml5Source: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "HTML5";
            /** Format: uuid */
            gameId: string;
            /** Format: uuid */
            releaseId: string;
            distribution: components["schemas"]["DesktopDistribution"];
        };
        /**
         * @description Only READY describes a verified self-contained, approved HTML5 package. Resolve short-lived download access separately, after checking current visibility and entitlement. Pending and withdrawn items are never listed in the public catalog.
         * @example {
         *       "state": "PENDING_REVIEW"
         *     }
         * @example {
         *       "state": "DISTRIBUTING"
         *     }
         * @example {
         *       "state": "READY",
         *       "bytes": 4096,
         *       "versionLabel": "1.0",
         *       "sha256": "231256a617205655385abf2b2747c021883f7757d54ad84e7321d39546ccaacd"
         *     }
         * @example {
         *       "state": "REVOKED"
         *     }
         */
        DesktopDistribution: {
            /** @enum {string} */
            state: "PENDING_REVIEW" | "DISTRIBUTING" | "REVOKED";
        } | {
            /** @enum {string} */
            state: "READY";
            /** Format: int64 */
            bytes: number;
            sha256: string;
            versionLabel: string;
        };
        DiscoveryGame: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            gameId: string;
            /** @enum {string} */
            kind: "AI" | "RELEASE";
            title: string;
            description: string;
            creator: string;
            thumbnailUrl: string | null;
            genres: string[];
            models: string[];
            /** @enum {string} */
            platform: "HTML5" | "WINDOWS" | "LINUX" | "MACOS";
            aiAssisted: boolean;
            /** @description Whether the current entry has an eligible in-page player. Publication does not imply play testing. */
            playInPage: boolean;
            versionLabel: string | null;
            /** Format: int64 */
            bytes: number | null;
            /** Format: date-time */
            publishedAt: string;
        };
        DiscoveryPage: {
            items: components["schemas"]["DiscoveryGame"][];
            page: number;
            hasMore: boolean;
        };
        AiGameSource: {
            /** @enum {string} */
            source: "TRYAIGAME" | "AI8GAMES";
            sourceId: string;
            /** Format: uri */
            sourceUrl: string;
        };
        AiGame: {
            /** Format: uuid */
            id: string;
            title: string;
            description: string;
            creator: string;
            creatorUrl: string | null;
            /** Format: uri */
            playUrl: string;
            /** @description Checked player URL; may differ from the creator landing page in playUrl. Absent on older servers. */
            embedUrl?: string | null;
            thumbnailUrl: string | null;
            genres: string[];
            models: string[];
            languages: string[];
            /** @enum {string} */
            accessStatus: "FREE" | "LOGIN" | "PAID" | "UNKNOWN";
            /** @enum {string} */
            embedStatus: "UNCHECKED" | "CANDIDATE" | "BLOCKED" | "ERROR" | "VERIFIED";
            embedOrigins: string[];
            checkReason: string | null;
            checkedAt: string | null;
            /** @enum {string} */
            visibility: "DRAFT" | "PUBLISHED" | "HIDDEN";
            /** Format: int64 */
            version: number;
            sources: components["schemas"]["AiGameSource"][];
        };
        AiGamePage: {
            items: components["schemas"]["AiGame"][];
            page: number;
            hasMore: boolean;
        };
        AiGameImportJob: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            source: "TRYAIGAME" | "AI8GAMES";
            /** @enum {string} */
            state: "RUNNING" | "COMPLETED" | "FAILED";
            added: number;
            updated: number;
            excluded: number;
            errors: number;
            total: number;
            completed: number;
            /** Format: date-time */
            createdAt: string;
            finishedAt: string | null;
            errorCodes: string[];
        };
        AiGameJobs: {
            items: components["schemas"]["AiGameImportJob"][];
        };
        AiGameImport: {
            /** @enum {string} */
            source: "TRYAIGAME" | "AI8GAMES";
        };
        AiGameEdit: {
            title: string;
            description: string;
            genres: string[];
        };
        AiGameDecision: {
            /** @description True records a successful manual play test and requires a fresh eligible check. False publishes metadata without asserting playability; blocked embeds remain unavailable. */
            playedSuccessfully: boolean;
            /** Format: uri */
            testedUrl: string;
            note: string;
        };
        AiGameEmbedPolicy: {
            origins: string[];
            /** Format: uri */
            playUrl: string;
            /** Format: int64 */
            version: number;
        };
        AiGameAudit: {
            /** Format: uuid */
            id: string;
            action: string;
            note: string;
            /** Format: date-time */
            createdAt: string;
        };
        AiGameHistory: {
            items: components["schemas"]["AiGameAudit"][];
        };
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
        PublicProfileIdentity: {
            /** Format: uuid */
            id: string;
            handle: string;
            displayName: string;
            avatarUrl: string | null;
        };
        ProfileSectionInfo: {
            visible: boolean;
            count: number | null;
        };
        ProfileCapabilities: {
            /** @constant */
            progression: true;
        };
        ProfileGame: {
            /** Format: uuid */
            id: string;
            title: string;
            /** @enum {string} */
            platform: "HTML5" | "WINDOWS" | "LINUX" | "MACOS";
            coverUrl: string | null;
            /** Format: date-time */
            createdAt: string;
        };
        ProfileSections: {
            games: components["schemas"]["ProfileSectionInfo"];
            library: components["schemas"]["ProfileSectionInfo"];
            reviews: components["schemas"]["ProfileSectionInfo"];
            friends: components["schemas"]["ProfileSectionInfo"];
            followers: components["schemas"]["ProfileSectionInfo"];
            following: components["schemas"]["ProfileSectionInfo"];
            activity: components["schemas"]["ProfileSectionInfo"];
            comments: components["schemas"]["ProfileSectionInfo"];
        };
        PublicProfile: {
            /** Format: uuid */
            id: string;
            handle: string;
            displayName: string;
            avatarUrl: string | null;
            bio: string | null;
            bannerUrl: string | null;
            createdAt: string | null;
            featuredGames: components["schemas"]["ProfileGame"][] | null;
            sections: components["schemas"]["ProfileSections"];
            capabilities: components["schemas"]["ProfileCapabilities"];
            viewer: components["schemas"]["ProfileViewer"];
            /** @description Null when neither progression nor playtime may be viewed. Each private metric is null; never a fabricated zero. */
            progression: components["schemas"]["ProgressionSummary"] | null;
        };
        /** @description Actions and relationship of the authenticated viewer only; never account details of the target. */
        ProfileViewer: {
            owner: boolean;
            canEdit: boolean;
            canInteract: boolean;
            canComment: boolean;
            canFollow: boolean;
            following: boolean;
            blockedByMe: boolean;
            interactionBlocked: boolean;
            /** @enum {string} */
            relationship: "NONE" | "FRIENDS" | "INCOMING" | "OUTGOING";
            friendRequestId: string | null;
        };
        ProfileSettingsEdit: {
            /** @enum {string} */
            profileVisibility?: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            libraryVisibility?: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            reviewsVisibility?: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            friendsVisibility?: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            followersVisibility?: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            followingVisibility?: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            activityVisibility?: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            commentsVisibility?: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            commentPermission?: "DISABLED" | "FRIENDS_ONLY" | "VERIFIED_USERS";
            featuredGameIds?: string[];
            /** @enum {string} */
            progressionVisibility?: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            playtimeVisibility?: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
        };
        ProfileSettings: {
            /** @enum {string} */
            profileVisibility: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            libraryVisibility: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            reviewsVisibility: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            friendsVisibility: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            followersVisibility: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            followingVisibility: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            activityVisibility: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            commentsVisibility: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            commentPermission: "DISABLED" | "FRIENDS_ONLY" | "VERIFIED_USERS";
            featuredGameIds: string[];
            avatarUrl: string | null;
            bannerUrl: string | null;
            moderated: boolean;
            version: number;
            /** @enum {string} */
            progressionVisibility: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            /** @enum {string} */
            playtimeVisibility: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
            featuredBadgeId: string | null;
        };
        ProfileReview: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            gameId: string;
            gameTitle: string;
            rating: number;
            body: string;
            /** Format: date-time */
            createdAt: string;
        };
        ProfilePerson: {
            user: components["schemas"]["PublicProfileIdentity"];
            /** Format: date-time */
            createdAt: string;
        };
        ProfileActivity: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            kind: "REVIEW" | "SAVED_GAME" | "PUBLISHED_GAME";
            /** Format: uuid */
            gameId: string;
            gameTitle: string;
            /** Format: date-time */
            createdAt: string;
        };
        ProfileComment: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            profileId: string;
            author: components["schemas"]["PublicProfileIdentity"];
            body: string;
            /** Format: date-time */
            createdAt: string;
        };
        ProfileCommentInput: {
            body: string;
        };
        ProfileFriendRequest: {
            /** Format: uuid */
            id: string;
            sender: components["schemas"]["PublicProfileIdentity"];
            recipient: components["schemas"]["PublicProfileIdentity"];
            /** @enum {string} */
            state: "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED" | "BLOCKED";
            /** Format: date-time */
            createdAt: string;
        };
        ProfileFriendInput: {
            /** Format: uuid */
            targetUserId: string;
        };
        ProfileReportInput: {
            /** @enum {string} */
            kind: "PROFILE" | "PROFILE_COMMENT";
            /** Format: uuid */
            targetId: string;
            reason: string;
        };
        ProfileReport: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            kind: "PROFILE" | "PROFILE_COMMENT";
            /** Format: uuid */
            targetId: string;
            reason: string;
            content: string;
            hidden: boolean;
            /** Format: date-time */
            createdAt: string;
            avatarUrl: string | null;
            bannerUrl: string | null;
        };
        ProfileReportResolution: {
            /** @enum {string} */
            action: "HIDE" | "DISMISS";
            reason: string;
        };
        ProfileRestore: {
            reason: string;
        };
        ProfileNotification: {
            id: string;
            /** @enum {string} */
            kind: "FRIEND_REQUEST" | "FRIEND_ACCEPTED" | "PROFILE_COMMENT";
            /** Format: uuid */
            sourceId: string;
            actor: components["schemas"]["PublicProfileIdentity"];
            /** Format: date-time */
            createdAt: string;
            read: boolean;
        };
        ProfileNotifications: {
            items: components["schemas"]["ProfileNotification"][];
            nextCursor: string | null;
            unreadCount: number;
        };
        ProfileNotificationsRead: {
            throughId: string;
        };
        ProfileGamePage: {
            items: components["schemas"]["ProfileGame"][];
            nextCursor: string | null;
        };
        ProfileReviewPage: {
            items: components["schemas"]["ProfileReview"][];
            nextCursor: string | null;
        };
        ProfilePersonPage: {
            items: components["schemas"]["ProfilePerson"][];
            nextCursor: string | null;
        };
        ProfileActivityPage: {
            items: components["schemas"]["ProfileActivity"][];
            nextCursor: string | null;
        };
        ProfileCommentPage: {
            items: components["schemas"]["ProfileComment"][];
            nextCursor: string | null;
        };
        ProfileFriendRequestPage: {
            items: components["schemas"]["ProfileFriendRequest"][];
            nextCursor: string | null;
        };
        ProfileReportPage: {
            items: components["schemas"]["ProfileReport"][];
            nextCursor: string | null;
        };
        AchievementDefinition: {
            key: string;
            title: string;
            description: string;
            xp: number;
            target: number;
            /** @enum {string} */
            rule: "GAME_EVENT" | "PLAYTIME";
            hidden: boolean;
        };
        AchievementCatalogInput: {
            achievements: components["schemas"]["AchievementDefinition"][];
        };
        AchievementCatalog: {
            /** Format: uuid */
            gameId: string;
            version: number;
            publishedAt: string | null;
            enabled: boolean;
            serverKeyConfigured: boolean;
            keyCreatedAt: string | null;
            achievements: components["schemas"]["AchievementDefinition"][];
        };
        AchievementCatalogState: {
            enabled: boolean;
        };
        GameServerKey: {
            /** Format: uuid */
            keyId: string;
            secret: string;
            /** Format: date-time */
            createdAt: string;
        };
        PlayStart: {
            /** Format: uuid */
            gameId: string;
            /** Format: uuid */
            clientRequestId: string;
        };
        PlayHeartbeat: {
            sequence: number;
            paused: boolean;
        };
        PlaySession: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            gameId: string;
            /** @enum {string} */
            channel: "WEB" | "SERVER";
            sequence: number;
            playedSeconds: number;
            /** Format: date-time */
            startedAt: string;
            /** Format: date-time */
            expiresAt: string;
            paused: boolean;
            ended: boolean;
        };
        GameLinkCode: {
            code: string;
            /** Format: date-time */
            expiresAt: string;
        };
        GameLinkExchange: {
            code: string;
            /** Format: uuid */
            clientRequestId: string;
        };
        GameServerSession: {
            sessionToken: string;
            session: components["schemas"]["PlaySession"];
        };
        GameServerHeartbeat: {
            sessionToken: string;
            sequence: number;
            paused: boolean;
        };
        GameServerEnd: {
            sessionToken: string;
        };
        AchievementEvent: {
            sessionToken: string;
            /** Format: uuid */
            eventId: string;
            achievementKey: string;
            value: number;
        };
        AchievementAward: {
            key: string;
            value: number;
            target: number;
            unlocked: boolean;
            unlockedAt: string | null;
            xp: number;
            duplicate: boolean;
        };
        GameAchievement: {
            /** Format: uuid */
            id: string;
            key: string | null;
            title: string | null;
            description: string | null;
            xp: number;
            /** @enum {string} */
            tier: "BRONZE" | "SILVER" | "GOLD";
            target: number | null;
            value: number | null;
            hidden: boolean;
            unlocked: boolean;
            unlockedAt: string | null;
        };
        ProgressionBadge: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            gameId: string;
            gameTitle: string;
            coverUrl: string | null;
            /** @enum {string} */
            kind: "COMPLETION";
            xp: number;
            /** Format: date-time */
            earnedAt: string;
        };
        ProgressionSummary: {
            xp: number | null;
            level: number | null;
            levelStartXp: number | null;
            nextLevelXp: number | null;
            unlockedAchievements: number | null;
            completedGames: number | null;
            playedSeconds: number | null;
            recentPlayedSeconds: number | null;
            lastPlayedAt: string | null;
            featuredBadge: components["schemas"]["ProgressionBadge"] | null;
            progressionVisible: boolean;
            playtimeVisible: boolean;
        };
        GameProgress: {
            /** Format: uuid */
            gameId: string;
            title: string;
            /** @enum {string} */
            platform: "HTML5" | "WINDOWS" | "LINUX" | "MACOS";
            coverUrl: string | null;
            totalAchievements: number | null;
            unlockedAchievements: number | null;
            earnedXp: number | null;
            totalXp: number | null;
            playedSeconds: number | null;
            recentPlayedSeconds: number | null;
            lastPlayedAt: string | null;
            /** Format: date-time */
            updatedAt: string;
        };
        BadgeShowcaseInput: {
            badgeId: string | null;
        };
        BadgeShowcaseResult: {
            badgeId: string | null;
            version: number;
        };
        GameProgressPage: {
            items: components["schemas"]["GameProgress"][];
            nextCursor: string | null;
        };
        ProgressionBadgePage: {
            items: components["schemas"]["ProgressionBadge"][];
            nextCursor: string | null;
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
    createDesktopGrant: {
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
                    /**
                     * Format: uuid
                     * @description The account shown for confirmation. A mismatch requires fresh confirmation.
                     */
                    expectedAccountId?: string;
                    challenge: string;
                    state: string;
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
                    "application/json": {
                        code: string;
                    };
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
        };
    };
    exchangeDesktopGrant: {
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
                    code: string;
                    verifier: string;
                    state: string;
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
                    "application/json": components["schemas"]["Account"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
        };
    };
    listDesktopPackages: {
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
                    "application/json": components["schemas"]["DesktopPackagePage"];
                };
            };
            400: components["responses"]["Problem"];
        };
    };
    getDesktopPackageTicket: {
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
                    "application/json": components["schemas"]["DesktopPackageTicket"];
                };
            };
            401: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    approveDesktopDistribution: {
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
                    testedOffline: boolean;
                    entryPoint: string;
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
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    revokeDesktopDistribution: {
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
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
        };
    };
    discoverGames: {
        parameters: {
            query?: {
                q?: string;
                genre?: "" | "action" | "adventure" | "puzzle" | "casual" | "simulation";
                type?: "" | "new" | "browser" | "ai";
                sort?: "newest" | "oldest" | "title";
                source?: "" | "TRYAIGAME" | "AI8GAMES";
                model?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Published games, 24 per page, stable ordering across both sources. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DiscoveryPage"];
                };
            };
            422: components["responses"]["Problem"];
        };
    };
    aiGames: {
        parameters: {
            query?: {
                q?: string;
                genre?: string;
                model?: string;
                source?: string;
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
                    "application/json": components["schemas"]["AiGamePage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    aiGame: {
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
                    "application/json": components["schemas"]["AiGame"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    aiGameEmbedPolicy: {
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
                    "application/json": components["schemas"]["AiGameEmbedPolicy"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    adminAiGames: {
        parameters: {
            query?: {
                q?: string;
                genre?: string;
                model?: string;
                source?: string;
                page?: number;
                state?: "DRAFT" | "PUBLISHED" | "HIDDEN";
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
                    "application/json": components["schemas"]["AiGamePage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    aiGameImports: {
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
                    "application/json": components["schemas"]["AiGameJobs"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    startAiGameImport: {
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
                "application/json": components["schemas"]["AiGameImport"];
            };
        };
        responses: {
            /** @description Success */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGameImportJob"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    aiGameImport: {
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
                    "application/json": components["schemas"]["AiGameImportJob"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    adminAiGame: {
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
                    "application/json": components["schemas"]["AiGame"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    editAiGame: {
        parameters: {
            query?: never;
            header: {
                /** @description Quoted current game version. */
                "If-Match": string;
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
                "application/json": components["schemas"]["AiGameEdit"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGame"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    previewAiGamePolicy: {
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
                    "application/json": components["schemas"]["AiGameEmbedPolicy"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    aiGameHistory: {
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
                    "application/json": components["schemas"]["AiGameHistory"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    checkAiGame: {
        parameters: {
            query?: never;
            header: {
                /** @description Quoted current game version. */
                "If-Match": string;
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
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGameImportJob"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    publishAiGame: {
        parameters: {
            query?: never;
            header: {
                /** @description Quoted current game version. */
                "If-Match": string;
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
                "application/json": components["schemas"]["AiGameDecision"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AiGame"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    hideAiGame: {
        parameters: {
            query?: never;
            header: {
                /** @description Quoted current game version. */
                "If-Match": string;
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
                    "application/json": components["schemas"]["AiGame"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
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
    publicProfile: {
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
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicProfile"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    publicProfileByHandle: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                handle: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicProfile"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileGames: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileGamePage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileLibrary: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileGamePage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileReviews: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileReviewPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileFriends: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfilePersonPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileFollowers: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfilePersonPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileFollowing: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfilePersonPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileActivity: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileActivityPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileComments: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileCommentPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    createProfileComment: {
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
                "application/json": components["schemas"]["ProfileCommentInput"];
            };
        };
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileComment"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileSettings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    /** @description Shared users.lock_version, also used by GET/PATCH /me. */
                    ETag?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileSettings"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    editProfileSettings: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
                "If-Match": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProfileSettingsEdit"];
            };
        };
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    /** @description Shared users.lock_version, also used by GET/PATCH /me. */
                    ETag?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileSettings"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    putProfileMedia: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
                "If-Match": string;
            };
            path: {
                slot: "avatar" | "banner";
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
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    /** @description Shared users.lock_version, also used by GET/PATCH /me. */
                    ETag?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileSettings"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            /** @description Nginx rejects bodies above 2 MiB before the API; the body is not an API Problem. */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    deleteProfileMedia: {
        parameters: {
            query?: never;
            header: {
                /** @description Use headerName and masked token returned by GET /auth/csrf with the same session cookie. */
                "X-CSRF-TOKEN": components["parameters"]["Csrf"];
                Origin: components["parameters"]["Origin"];
                "If-Match": string;
            };
            path: {
                slot: "avatar" | "banner";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    /** @description Shared users.lock_version, also used by GET/PATCH /me. */
                    ETag?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileSettings"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileMedia: {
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
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileFriendRequests: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
                direction?: "incoming" | "outgoing";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileFriendRequestPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    sendProfileFriendRequest: {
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
                "application/json": components["schemas"]["ProfileFriendInput"];
            };
        };
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileFriendRequest"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    cancelProfileFriendRequest: {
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
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    acceptProfileFriendRequest: {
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
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    declineProfileFriendRequest: {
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
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    myProfileFriends: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfilePersonPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    deleteProfileFriend: {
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
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileBlocks: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfilePersonPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    blockProfileUser: {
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
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    unblockProfileUser: {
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
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    deleteProfileComment: {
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
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    reportProfileContent: {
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
                "application/json": components["schemas"]["ProfileReportInput"];
            };
        };
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileModerationReports: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileReportPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    resolveProfileReport: {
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
                "application/json": components["schemas"]["ProfileReportResolution"];
            };
        };
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    restoreProfile: {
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
                "application/json": components["schemas"]["ProfileRestore"];
            };
        };
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileNotifications: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileNotifications"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    readProfileNotifications: {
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
                "application/json": components["schemas"]["ProfileNotificationsRead"];
            };
        };
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileReportMedia: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                slot: "avatar" | "banner";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success. Cookie-dependent response uses Cache-Control: no-store. */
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
            415: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileProgression: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProgressionSummary"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileGameProgress: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                user: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameProgressPage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileAchievements: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user: string;
                game: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameAchievement"][];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    profileBadges: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                user: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProgressionBadgePage"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    gameAchievementCatalog: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                game: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameAchievement"][];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    setFeaturedBadge: {
        parameters: {
            query?: never;
            header: {
                /** @description Quoted current version. Missing 428; stale 412. */
                "If-Match": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BadgeShowcaseInput"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BadgeShowcaseResult"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    activePlaySessions: {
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
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlaySession"][];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    startWebPlaySession: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlayStart"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlaySession"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    webPlayHeartbeat: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlayHeartbeat"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlaySession"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    stopPlaySession: {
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
                    "Cache-Control"?: "no-store";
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
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    createGameLinkCode: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                game: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameLinkCode"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    studioProgressionCatalog: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                game: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AchievementCatalog"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    saveAchievementCatalog: {
        parameters: {
            query?: never;
            header: {
                /** @description Quoted current version. Missing 428; stale 412. */
                "If-Match": string;
            };
            path: {
                game: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AchievementCatalogInput"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AchievementCatalog"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    setProgressionEnabled: {
        parameters: {
            query?: never;
            header: {
                /** @description Quoted current version. Missing 428; stale 412. */
                "If-Match": string;
            };
            path: {
                game: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AchievementCatalogState"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AchievementCatalog"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    publishAchievementCatalog: {
        parameters: {
            query?: never;
            header: {
                /** @description Quoted current version. Missing 428; stale 412. */
                "If-Match": string;
            };
            path: {
                game: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AchievementCatalog"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    rotateGameServerKey: {
        parameters: {
            query?: never;
            header: {
                /** @description Quoted current version. Missing 428; stale 412. */
                "If-Match": string;
            };
            path: {
                game: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameServerKey"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    revokeGameServerKey: {
        parameters: {
            query?: never;
            header: {
                /** @description Quoted current version. Missing 428; stale 412. */
                "If-Match": string;
            };
            path: {
                game: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Success */
            204: {
                headers: {
                    "Cache-Control"?: "no-store";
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
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    exchangeGameLink: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GameLinkExchange"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GameServerSession"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    gameServerHeartbeat: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GameServerHeartbeat"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlaySession"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    gameServerEnd: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GameServerEnd"];
            };
        };
        responses: {
            /** @description Success */
            204: {
                headers: {
                    "Cache-Control"?: "no-store";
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
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
    gameServerAchievementEvent: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AchievementEvent"];
            };
        };
        responses: {
            /** @description Success */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AchievementAward"];
                };
            };
            400: components["responses"]["Problem"];
            401: components["responses"]["Problem"];
            403: components["responses"]["Problem"];
            404: components["responses"]["Problem"];
            409: components["responses"]["Problem"];
            412: components["responses"]["Problem"];
            422: components["responses"]["Problem"];
            428: components["responses"]["Problem"];
            429: components["responses"]["Problem"];
            503: components["responses"]["Problem"];
        };
    };
}
