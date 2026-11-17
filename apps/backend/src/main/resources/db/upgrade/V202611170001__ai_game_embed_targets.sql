-- The source URL remains the deduplication key. Only the checked player is framed.
ALTER TABLE ai_games ADD COLUMN embed_url varchar(2048);
UPDATE ai_games SET embed_url=play_url WHERE embed_status IN ('CANDIDATE','VERIFIED');
