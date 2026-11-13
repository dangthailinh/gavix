CREATE TABLE game_library (
 user_id uuid NOT NULL REFERENCES users(id), game_id uuid NOT NULL REFERENCES games(id),
 title varchar(80) NOT NULL, platform varchar(10) NOT NULL, saved_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,game_id)
);
CREATE INDEX library_user_saved ON game_library(user_id,saved_at DESC,game_id);
CREATE TABLE game_reviews (
 id uuid PRIMARY KEY, game_id uuid NOT NULL REFERENCES games(id), author_id uuid NOT NULL REFERENCES users(id),
 rating smallint NOT NULL CHECK(rating BETWEEN 1 AND 5), body varchar(2000) NOT NULL,
 hidden boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(game_id,author_id)
);
CREATE INDEX reviews_game_created ON game_reviews(game_id,created_at DESC,id) WHERE NOT hidden;
CREATE TABLE game_comments (
 id uuid PRIMARY KEY, game_id uuid NOT NULL REFERENCES games(id), author_id uuid NOT NULL REFERENCES users(id),
 body varchar(2000) NOT NULL, hidden boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX comments_game_created ON game_comments(game_id,created_at DESC,id) WHERE NOT hidden;
CREATE TABLE developer_follows (
 user_id uuid NOT NULL REFERENCES users(id), developer_id uuid NOT NULL REFERENCES users(id),
 created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,developer_id), CHECK(user_id<>developer_id)
);
CREATE INDEX follows_developer ON developer_follows(developer_id);
CREATE TABLE community_reports (
 id uuid PRIMARY KEY, reporter_id uuid NOT NULL REFERENCES users(id), kind varchar(10) NOT NULL CHECK(kind IN ('review','comment')),
 target_id uuid NOT NULL, reason varchar(500) NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 resolved_at timestamptz, resolved_by uuid REFERENCES users(id), UNIQUE(reporter_id,kind,target_id)
);
CREATE INDEX reports_pending ON community_reports(created_at) WHERE resolved_at IS NULL;
