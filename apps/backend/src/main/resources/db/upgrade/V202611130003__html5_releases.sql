ALTER TABLE game_releases DROP CONSTRAINT game_releases_platform_check;
ALTER TABLE game_releases ADD CONSTRAINT game_releases_platform_check CHECK(platform IN ('WINDOWS','LINUX','MACOS','HTML5'));
ALTER TABLE game_releases ADD COLUMN html_ready boolean NOT NULL DEFAULT false;
ALTER TABLE game_releases ADD COLUMN html_bytes bigint NOT NULL DEFAULT 0 CHECK(html_bytes>=0);
