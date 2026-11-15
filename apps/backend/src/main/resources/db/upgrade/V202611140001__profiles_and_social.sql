-- Profile settings are separate from authentication. Missing rows use the same defaults
-- in application reads, so existing registration/OAuth transactions stay compatible.
CREATE TABLE profile_settings (
 user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 profile_visibility varchar(12) NOT NULL DEFAULT 'PUBLIC',
 library_visibility varchar(12) NOT NULL DEFAULT 'PRIVATE',
 reviews_visibility varchar(12) NOT NULL DEFAULT 'PRIVATE',
 friends_visibility varchar(12) NOT NULL DEFAULT 'PRIVATE',
 followers_visibility varchar(12) NOT NULL DEFAULT 'PRIVATE',
 following_visibility varchar(12) NOT NULL DEFAULT 'PRIVATE',
 activity_visibility varchar(12) NOT NULL DEFAULT 'PRIVATE',
 comments_visibility varchar(12) NOT NULL DEFAULT 'FRIENDS_ONLY',
 comment_permission varchar(14) NOT NULL DEFAULT 'FRIENDS_ONLY',
 moderated_at timestamptz,
 CHECK (profile_visibility IN ('PUBLIC','FRIENDS_ONLY','PRIVATE')),
 CHECK (library_visibility IN ('PUBLIC','FRIENDS_ONLY','PRIVATE')),
 CHECK (reviews_visibility IN ('PUBLIC','FRIENDS_ONLY','PRIVATE')),
 CHECK (friends_visibility IN ('PUBLIC','FRIENDS_ONLY','PRIVATE')),
 CHECK (followers_visibility IN ('PUBLIC','FRIENDS_ONLY','PRIVATE')),
 CHECK (following_visibility IN ('PUBLIC','FRIENDS_ONLY','PRIVATE')),
 CHECK (activity_visibility IN ('PUBLIC','FRIENDS_ONLY','PRIVATE')),
 CHECK (comments_visibility IN ('PUBLIC','FRIENDS_ONLY','PRIVATE')),
 CHECK (comment_permission IN ('DISABLED','FRIENDS_ONLY','VERIFIED_USERS'))
);
INSERT INTO profile_settings(user_id) SELECT id FROM users;

CREATE TABLE profile_media (
 id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 slot varchar(6) NOT NULL CHECK (slot IN ('avatar','banner')),
 content_type varchar(10) NOT NULL CHECK (content_type IN ('image/png','image/jpeg')),
 content bytea NOT NULL CHECK (octet_length(content) BETWEEN 1 AND 2097152),
 UNIQUE(user_id,slot)
);
CREATE TABLE profile_featured_games (
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
 position smallint NOT NULL CHECK (position BETWEEN 0 AND 5),
 PRIMARY KEY(user_id,game_id), UNIQUE(user_id,position)
);
CREATE INDEX profile_featured_game ON profile_featured_games(game_id);

CREATE TABLE profile_friend_requests (
 id uuid PRIMARY KEY,
 sender_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 recipient_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 user_low uuid GENERATED ALWAYS AS (least(sender_id,recipient_id)) STORED,
 user_high uuid GENERATED ALWAYS AS (greatest(sender_id,recipient_id)) STORED,
 state varchar(9) NOT NULL DEFAULT 'PENDING' CHECK (state IN ('PENDING','ACCEPTED','DECLINED','CANCELLED','BLOCKED')),
 created_at timestamptz NOT NULL DEFAULT now(),
 resolved_at timestamptz,
 CHECK (sender_id<>recipient_id)
);
CREATE UNIQUE INDEX profile_request_pending_pair ON profile_friend_requests(user_low,user_high) WHERE state='PENDING';
CREATE INDEX profile_requests_incoming ON profile_friend_requests(recipient_id,created_at DESC,id DESC);
CREATE INDEX profile_requests_outgoing ON profile_friend_requests(sender_id,created_at DESC,id DESC);
CREATE TABLE profile_friendships (
 user_low uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 user_high uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_low,user_high), CHECK(user_low<user_high)
);
CREATE INDEX profile_friends_low ON profile_friendships(user_low,created_at DESC,user_high DESC);
CREATE INDEX profile_friends_high ON profile_friendships(user_high,created_at DESC,user_low DESC);
CREATE TABLE profile_blocks (
 blocker_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 blocked_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(blocker_id,blocked_id), CHECK(blocker_id<>blocked_id)
);
CREATE INDEX profile_blocks_owner_created ON profile_blocks(blocker_id,created_at DESC,blocked_id DESC);
CREATE INDEX profile_blocks_target ON profile_blocks(blocked_id,blocker_id);

CREATE TABLE profile_comments (
 id uuid PRIMARY KEY,
 profile_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 author_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 body varchar(2000) NOT NULL CHECK(length(trim(body))>0),
 hidden boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX profile_comments_visible ON profile_comments(profile_id,created_at DESC,id DESC) WHERE NOT hidden;
CREATE INDEX profile_comments_author ON profile_comments(author_id);
CREATE TABLE profile_reports (
 id uuid PRIMARY KEY,
 reporter_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 kind varchar(15) NOT NULL CHECK(kind IN ('PROFILE','PROFILE_COMMENT')),
 target_id uuid NOT NULL,
 reason varchar(500) NOT NULL CHECK(length(trim(reason))>0),
 created_at timestamptz NOT NULL DEFAULT now(),
 resolved_at timestamptz,
 resolved_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX profile_reports_unique_pending ON profile_reports(reporter_id,kind,target_id) WHERE resolved_at IS NULL;
CREATE INDEX profile_reports_pending ON profile_reports(created_at DESC,id DESC) WHERE resolved_at IS NULL;
CREATE INDEX profile_reports_target ON profile_reports(kind,target_id);
CREATE INDEX profile_reports_resolver ON profile_reports(resolved_by);
CREATE TABLE profile_moderation_audit (
 id uuid PRIMARY KEY,
 actor_id uuid REFERENCES users(id) ON DELETE SET NULL,
 kind varchar(15) NOT NULL CHECK(kind IN ('PROFILE','PROFILE_COMMENT')),
 target_id uuid NOT NULL,
 action varchar(7) NOT NULL CHECK(action IN ('HIDE','DISMISS','RESTORE')),
 reason varchar(500) NOT NULL CHECK(length(trim(reason))>0),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX profile_audit_target ON profile_moderation_audit(kind,target_id,created_at DESC,id DESC);
CREATE INDEX profile_audit_actor ON profile_moderation_audit(actor_id);
CREATE TABLE profile_notifications (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 recipient_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 actor_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 kind varchar(16) NOT NULL CHECK(kind IN ('FRIEND_REQUEST','FRIEND_ACCEPTED','PROFILE_COMMENT')),
 source_id uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 read_at timestamptz,
 suppressed boolean NOT NULL DEFAULT false,
 UNIQUE(recipient_id,kind,source_id)
);
CREATE INDEX profile_notifications_recipient ON profile_notifications(recipient_id,id DESC) WHERE NOT suppressed;
CREATE INDEX profile_notifications_unread ON profile_notifications(recipient_id,id) WHERE read_at IS NULL AND NOT suppressed;
CREATE INDEX profile_notifications_actor ON profile_notifications(actor_id,recipient_id);
CREATE INDEX profile_reviews_author ON game_reviews(author_id,created_at DESC,id DESC) WHERE NOT hidden;
CREATE INDEX profile_follows_owner ON developer_follows(user_id,created_at DESC,developer_id DESC);
CREATE INDEX profile_follows_target ON developer_follows(developer_id,created_at DESC,user_id DESC);
