-- Additive upgrade: immutable release presentation, private media and durable events.
ALTER TABLE game_drafts ADD COLUMN presentation jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(presentation) = 'object');
ALTER TABLE game_releases ADD COLUMN presentation jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(presentation) = 'object');
ALTER TABLE game_releases ADD COLUMN entry_point text;
ALTER TABLE game_releases ADD COLUMN job_stage varchar(32);
ALTER TABLE game_releases ADD COLUMN processing_started_at timestamptz;
ALTER TABLE game_releases ADD COLUMN review_note varchar(1000);
CREATE INDEX game_releases_game_created ON game_releases(game_id, created_at DESC, id DESC);
CREATE INDEX game_releases_owner_hash ON game_releases(owner_id, sha256) WHERE state <> 'DELETED';
CREATE INDEX games_owner_created ON games(owner_id, created_at DESC, id DESC);

CREATE TABLE studio_media (
    id uuid PRIMARY KEY,
    game_id uuid NOT NULL,
    owner_id uuid NOT NULL REFERENCES users(id),
    content_type varchar(20) NOT NULL CHECK (content_type IN ('image/png','image/jpeg')),
    content bytea NOT NULL CHECK (octet_length(content) BETWEEN 1 AND 2097152),
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (game_id, owner_id) REFERENCES games(id, owner_id)
);
CREATE INDEX studio_media_game ON studio_media(game_id);
CREATE INDEX studio_media_owner ON studio_media(owner_id);

CREATE TABLE release_events (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    release_id uuid NOT NULL REFERENCES game_releases(id),
    owner_id uuid NOT NULL REFERENCES users(id),
    state varchar(24) NOT NULL,
    reason varchar(80),
    created_at timestamptz NOT NULL DEFAULT now(),
    read_at timestamptz
);
CREATE INDEX release_events_owner_id ON release_events(owner_id, id DESC);
CREATE INDEX release_events_unread ON release_events(owner_id, id DESC) WHERE read_at IS NULL;
CREATE INDEX release_events_release_id ON release_events(release_id, id);

CREATE FUNCTION record_release_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'INSERT' OR NEW.state IS DISTINCT FROM OLD.state THEN
        INSERT INTO release_events(release_id,owner_id,state,reason,read_at)
        VALUES (NEW.id,NEW.owner_id,NEW.state,NEW.reason,
            CASE WHEN NEW.state IN ('QUEUED','AWAITING_REVIEW','PUBLISHED','DELETE_PENDING') THEN NULL ELSE now() END);
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER release_event_created AFTER INSERT OR UPDATE OF state ON game_releases
    FOR EACH ROW EXECUTE FUNCTION record_release_event();
-- Existing releases get history without sending old notifications again.
INSERT INTO release_events(release_id,owner_id,state,reason,read_at)
    SELECT id,owner_id,state,reason,now() FROM game_releases;

CREATE TABLE game_preview_grants (
    token_hash char(64) PRIMARY KEY,
    release_id uuid NOT NULL REFERENCES game_releases(id),
    owner_id uuid NOT NULL REFERENCES users(id),
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX game_preview_grants_release ON game_preview_grants(release_id);
CREATE INDEX game_preview_grants_owner ON game_preview_grants(owner_id);
CREATE INDEX game_preview_grants_expiry ON game_preview_grants(expires_at);
