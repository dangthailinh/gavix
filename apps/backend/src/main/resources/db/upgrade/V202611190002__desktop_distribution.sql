CREATE TABLE desktop_distribution (
    release_id uuid PRIMARY KEY REFERENCES game_releases(id),
    checked_by uuid NOT NULL REFERENCES users(id),
    entry_point varchar(240) NOT NULL,
    state varchar(16) NOT NULL CHECK (state IN ('DISTRIBUTING','READY','WITHDRAWING','REVOKED')),
    object_etag varchar(160),
    next_attempt timestamptz NOT NULL DEFAULT now()
);
