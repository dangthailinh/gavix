-- Draft metadata is private and independent of storage/upload availability.
ALTER TABLE games ADD CONSTRAINT games_id_owner_unique UNIQUE (id, owner_id);
CREATE TABLE game_drafts (
    game_id uuid PRIMARY KEY,
    owner_id uuid NOT NULL REFERENCES users(id),
    client_request_id uuid NOT NULL,
    initial_metadata text NOT NULL,
    title varchar(80) NOT NULL CHECK (length(btrim(title)) BETWEEN 2 AND 80),
    description varchar(2000) NOT NULL CHECK (length(btrim(description)) BETWEEN 10 AND 2000),
    category varchar(20) NOT NULL CHECK (category IN ('action','adventure','puzzle','casual','simulation')),
    platform varchar(10) NOT NULL CHECK (platform IN ('WINDOWS','LINUX','MACOS','HTML5')),
    ai_assisted boolean NOT NULL,
    categories text[] NOT NULL CHECK (cardinality(categories) BETWEEN 1 AND 5
        AND array_ndims(categories)=1 AND array_lower(categories,1)=1
        AND array_position(categories,NULL) IS NULL
        AND categories <@ ARRAY['action','adventure','puzzle','casual','simulation']::text[]
        AND category=categories[1]),
    lock_version bigint NOT NULL DEFAULT 0 CHECK (lock_version >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (game_id, owner_id) REFERENCES games(id, owner_id),
    UNIQUE (owner_id, client_request_id)
);
CREATE INDEX game_drafts_owner_created ON game_drafts(owner_id, created_at DESC, game_id DESC);

-- Nullable for older application versions that still insert only category.
ALTER TABLE game_releases ADD COLUMN categories text[];
UPDATE game_releases SET categories=ARRAY[category];
ALTER TABLE game_releases ADD CONSTRAINT game_release_categories_valid CHECK (
    categories IS NULL OR (cardinality(categories) BETWEEN 1 AND 5
    AND array_ndims(categories)=1 AND array_lower(categories,1)=1
    AND array_position(categories,NULL) IS NULL
    AND categories <@ ARRAY['action','adventure','puzzle','casual','simulation']::text[]
    AND category=categories[1])
);
