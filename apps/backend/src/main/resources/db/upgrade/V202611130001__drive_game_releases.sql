CREATE TABLE games (
    id uuid PRIMARY KEY,
    owner_id uuid NOT NULL REFERENCES users(id),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE game_releases (
    id uuid PRIMARY KEY,
    game_id uuid NOT NULL REFERENCES games(id),
    owner_id uuid NOT NULL REFERENCES users(id),
    client_request_id uuid NOT NULL,
    title varchar(80) NOT NULL,
    description varchar(2000) NOT NULL,
    category varchar(20) NOT NULL CHECK (category IN ('action','adventure','puzzle','casual','simulation')),
    platform varchar(10) NOT NULL CHECK (platform IN ('WINDOWS','LINUX','MACOS')),
    ai_assisted boolean NOT NULL,
    version_label varchar(40) NOT NULL,
    file_name varchar(160) NOT NULL,
    file_bytes bigint NOT NULL CHECK (file_bytes > 0),
    sha256 char(64) NOT NULL CHECK (sha256 ~ '^[a-f0-9]{64}$'),
    storage_provider varchar(10) NOT NULL DEFAULT 'DRIVE' CHECK (storage_provider = 'DRIVE'),
    storage_key varchar(200) NOT NULL UNIQUE,
    upload_session text,
    state varchar(24) NOT NULL CHECK (state IN ('CREATING','UPLOADING','QUEUED','SCANNING','AWAITING_REVIEW','PUBLISHING','PUBLISHED','REJECTED','DELETE_PENDING','DELETED')),
    reason varchar(80),
    reviewed_by uuid REFERENCES users(id),
    lease_token uuid,
    lease_until timestamptz,
    attempts integer NOT NULL DEFAULT 0,
    next_attempt_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL DEFAULT now() + interval '1 hour',
    retain_until timestamptz NOT NULL DEFAULT now() + interval '8 days',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (owner_id, client_request_id),
    UNIQUE (game_id, version_label),
    UNIQUE (game_id, id)
);
ALTER TABLE games ADD COLUMN current_release_id uuid;
ALTER TABLE games ADD CONSTRAINT current_release_belongs_to_game
    FOREIGN KEY (id, current_release_id) REFERENCES game_releases(game_id, id);
CREATE INDEX game_releases_owner_created ON game_releases(owner_id, created_at DESC);
CREATE INDEX game_releases_worker ON game_releases(next_attempt_at, created_at)
    WHERE state IN ('CREATING','UPLOADING','QUEUED','SCANNING','PUBLISHING','DELETE_PENDING');
CREATE INDEX game_releases_review ON game_releases(created_at) WHERE state = 'AWAITING_REVIEW';
