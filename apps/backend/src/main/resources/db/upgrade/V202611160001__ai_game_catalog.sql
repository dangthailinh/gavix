-- External game metadata only. Executable content is never stored or proxied.
CREATE TABLE ai_games (
    id uuid PRIMARY KEY,
    title varchar(200) NOT NULL,
    description varchar(2000) NOT NULL DEFAULT '',
    creator varchar(200) NOT NULL,
    creator_url varchar(2048),
    play_url varchar(2048) NOT NULL UNIQUE,
    thumbnail_url varchar(2048),
    genres text[] NOT NULL DEFAULT '{}',
    models text[] NOT NULL DEFAULT '{}',
    languages text[] NOT NULL DEFAULT '{}',
    access_status varchar(20) NOT NULL DEFAULT 'UNKNOWN' CHECK (access_status IN ('FREE','LOGIN','PAID','UNKNOWN')),
    embed_status varchar(20) NOT NULL DEFAULT 'UNCHECKED' CHECK (embed_status IN ('UNCHECKED','CANDIDATE','BLOCKED','ERROR','VERIFIED')),
    embed_origins text[] NOT NULL DEFAULT '{}',
    check_reason varchar(100),
    checked_at timestamptz,
    visibility varchar(20) NOT NULL DEFAULT 'DRAFT' CHECK (visibility IN ('DRAFT','PUBLISHED','HIDDEN')),
    edited boolean NOT NULL DEFAULT false,
    version bigint NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (visibility <> 'PUBLISHED' OR (embed_status='VERIFIED' AND access_status NOT IN ('LOGIN','PAID') AND cardinality(embed_origins)>0))
);
CREATE INDEX ai_games_public ON ai_games(created_at DESC,id) WHERE visibility='PUBLISHED';
CREATE TABLE ai_game_sources (
    source varchar(20) NOT NULL CHECK (source IN ('TRYAIGAME','AI8GAMES')),
    source_id varchar(200) NOT NULL,
    game_id uuid NOT NULL REFERENCES ai_games(id),
    source_url varchar(2048) NOT NULL,
    last_seen_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(source,source_id)
);
CREATE INDEX ai_game_sources_game ON ai_game_sources(game_id);
CREATE TABLE ai_game_import_jobs (
    id uuid PRIMARY KEY,
    source varchar(20) NOT NULL CHECK (source IN ('TRYAIGAME','AI8GAMES')),
    state varchar(20) NOT NULL DEFAULT 'RUNNING' CHECK (state IN ('RUNNING','COMPLETED','FAILED')),
    requested_by uuid REFERENCES users(id) ON DELETE SET NULL,
    added integer NOT NULL DEFAULT 0,
    updated integer NOT NULL DEFAULT 0,
    excluded integer NOT NULL DEFAULT 0,
    errors integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    finished_at timestamptz
);
CREATE UNIQUE INDEX ai_game_import_one_active ON ai_game_import_jobs(source) WHERE state='RUNNING';
CREATE TABLE ai_game_import_items (
    id uuid PRIMARY KEY,
    job_id uuid NOT NULL REFERENCES ai_game_import_jobs(id) ON DELETE CASCADE,
    kind varchar(20) NOT NULL CHECK (kind IN ('CATALOG','DETAIL','CHECK')),
    url varchar(2048) NOT NULL,
    game_id uuid REFERENCES ai_games(id),
    state varchar(20) NOT NULL DEFAULT 'PENDING' CHECK (state IN ('PENDING','RUNNING','DONE','ERROR')),
    attempts integer NOT NULL DEFAULT 0,
    next_attempt_at timestamptz NOT NULL DEFAULT now(),
    lease_id uuid,
    lease_until timestamptz,
    error_code varchar(100),
    UNIQUE(job_id,kind,url)
);
CREATE INDEX ai_game_import_claim ON ai_game_import_items(next_attempt_at,id) WHERE state IN ('PENDING','RUNNING');
CREATE INDEX ai_game_import_job ON ai_game_import_items(job_id);
CREATE TABLE ai_game_audit (
    id uuid PRIMARY KEY,
    game_id uuid REFERENCES ai_games(id),
    actor_id uuid REFERENCES users(id) ON DELETE SET NULL,
    action varchar(40) NOT NULL,
    note varchar(1000) NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ai_game_audit_game ON ai_game_audit(game_id,created_at DESC);
CREATE TABLE ai_game_fetch_limits (
    host varchar(253) PRIMARY KEY,
    next_request_at timestamptz NOT NULL
);
