-- Progression is opt-in for viewers. Existing identity and social defaults are preserved.
ALTER TABLE profile_settings ADD COLUMN progression_visibility varchar(12) NOT NULL DEFAULT 'PRIVATE'
 CHECK (progression_visibility IN ('PUBLIC','FRIENDS_ONLY','PRIVATE'));
ALTER TABLE profile_settings ADD COLUMN playtime_visibility varchar(12) NOT NULL DEFAULT 'PRIVATE'
 CHECK (playtime_visibility IN ('PUBLIC','FRIENDS_ONLY','PRIVATE'));

CREATE TABLE progression_catalogs (
 game_id uuid PRIMARY KEY REFERENCES games(id) ON DELETE CASCADE,
 version bigint NOT NULL DEFAULT 0 CHECK(version>=0),
 published_at timestamptz,
 enabled boolean NOT NULL DEFAULT true,
 key_id uuid,
 key_hash char(64),
 key_created_at timestamptz,
 CHECK ((key_id IS NULL) = (key_hash IS NULL))
);
CREATE UNIQUE INDEX progression_key_hash ON progression_catalogs(key_hash) WHERE key_hash IS NOT NULL;
CREATE TABLE game_achievements (
 id uuid PRIMARY KEY,
 game_id uuid NOT NULL REFERENCES progression_catalogs(game_id) ON DELETE CASCADE,
 achievement_key varchar(64) NOT NULL CHECK(achievement_key ~ '^[A-Z][A-Z0-9_]{0,63}$'),
 title varchar(80) NOT NULL,
 description varchar(500) NOT NULL,
 xp smallint NOT NULL CHECK(xp BETWEEN 5 AND 200 AND xp % 5=0),
 target bigint NOT NULL CHECK(target BETWEEN 1 AND 1000000000),
 rule varchar(12) NOT NULL CHECK(rule IN ('GAME_EVENT','PLAYTIME')),
 hidden boolean NOT NULL DEFAULT false,
 position smallint NOT NULL CHECK(position BETWEEN 0 AND 99),
 UNIQUE(game_id,achievement_key), UNIQUE(game_id,position), UNIQUE(game_id,id)
);
CREATE TABLE game_player_stats (
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
 played_ms bigint NOT NULL DEFAULT 0 CHECK(played_ms>=0),
 last_played_at timestamptz,
 updated_at timestamptz NOT NULL,
 achievement_updated_at timestamptz,
 PRIMARY KEY(user_id,game_id)
);
CREATE INDEX game_player_stats_game ON game_player_stats(game_id);
CREATE INDEX game_player_stats_cursor ON game_player_stats(user_id,updated_at DESC,game_id DESC);
CREATE INDEX game_player_achievements_cursor ON game_player_stats(user_id,achievement_updated_at DESC,game_id DESC) WHERE achievement_updated_at IS NOT NULL;
CREATE TABLE game_play_days (
 user_id uuid NOT NULL,
 game_id uuid NOT NULL,
 day date NOT NULL,
 played_ms bigint NOT NULL CHECK(played_ms>=0),
 PRIMARY KEY(user_id,game_id,day),
 FOREIGN KEY(user_id,game_id) REFERENCES game_player_stats(user_id,game_id) ON DELETE CASCADE
);
CREATE TABLE game_player_achievements (
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 achievement_id uuid NOT NULL REFERENCES game_achievements(id) ON DELETE CASCADE,
 value bigint NOT NULL CHECK(value>=0),
 unlocked_at timestamptz,
 PRIMARY KEY(user_id,achievement_id)
);
CREATE INDEX game_player_achievement_definition ON game_player_achievements(achievement_id);
CREATE TABLE game_completion_badges (
 id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 game_id uuid NOT NULL REFERENCES progression_catalogs(game_id) ON DELETE CASCADE,
 earned_at timestamptz NOT NULL,
 UNIQUE(user_id,game_id)
);
CREATE INDEX game_badges_game ON game_completion_badges(game_id);
CREATE INDEX game_badges_cursor ON game_completion_badges(user_id,earned_at DESC,id DESC);
ALTER TABLE profile_settings ADD COLUMN featured_badge_id uuid REFERENCES game_completion_badges(id) ON DELETE SET NULL;
CREATE INDEX profile_featured_badge ON profile_settings(featured_badge_id) WHERE featured_badge_id IS NOT NULL;

CREATE TABLE game_play_grants (
 code_hash char(64) PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
 auth_version bigint NOT NULL,
 expires_at timestamptz NOT NULL,
 consumed_at timestamptz
);
CREATE INDEX game_grants_user ON game_play_grants(user_id);
CREATE INDEX game_grants_game ON game_play_grants(game_id);
CREATE INDEX game_grants_expiry ON game_play_grants(expires_at);
CREATE TABLE game_play_sessions (
 id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 game_id uuid NOT NULL,
 release_id uuid NOT NULL,
 client_request_id uuid NOT NULL,
 channel varchar(6) NOT NULL CHECK(channel IN ('WEB','SERVER')),
 auth_version bigint NOT NULL,
 web_session_hash char(64),
 web_session_ref char(36),
 key_id uuid,
 token_hash char(64),
 sequence bigint NOT NULL DEFAULT 0 CHECK(sequence>=0),
 started_at timestamptz NOT NULL,
 last_seen_at timestamptz NOT NULL,
 expires_at timestamptz NOT NULL,
 ended_at timestamptz,
 paused boolean NOT NULL DEFAULT false,
 played_ms bigint NOT NULL DEFAULT 0 CHECK(played_ms>=0),
 FOREIGN KEY(game_id,release_id) REFERENCES game_releases(game_id,id),
 UNIQUE(user_id,client_request_id),
 CHECK ((key_id IS NULL) = (token_hash IS NULL)),
 CHECK ((channel='WEB' AND web_session_hash IS NOT NULL AND web_session_ref IS NOT NULL)
     OR (channel='SERVER' AND web_session_hash IS NULL AND web_session_ref IS NULL AND key_id IS NOT NULL AND token_hash IS NOT NULL))
);
CREATE UNIQUE INDEX game_one_live_session ON game_play_sessions(user_id) WHERE ended_at IS NULL;
CREATE UNIQUE INDEX game_session_token ON game_play_sessions(token_hash) WHERE token_hash IS NOT NULL;
CREATE INDEX game_session_release ON game_play_sessions(game_id,release_id);
CREATE INDEX game_session_expiry ON game_play_sessions(expires_at) WHERE ended_at IS NULL;
CREATE TABLE game_achievement_events (
 game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 event_id uuid NOT NULL,
 achievement_key varchar(64) NOT NULL,
 value bigint NOT NULL CHECK(value BETWEEN 0 AND 1000000000),
 created_at timestamptz NOT NULL,
 PRIMARY KEY(game_id,user_id,event_id)
);
CREATE INDEX game_events_user ON game_achievement_events(user_id);
