-- Public creator players inspected on 2026-11-17. Header checks are not full play verification.
-- Preserve visibility, source identity, edited metadata and newer operator checks.
WITH targets(play_url,embed_url,origin) AS (VALUES
('https://echoplayroom.itch.io/murims-last-hope','https://itch.io/embed-upload/19650695','https://itch.io'),
('https://noanoa.itch.io/echo-noein-battlefront','https://itch.io/embed-upload/20464250','https://itch.io'),
('https://bannerfall.itch.io/siege-wing','https://itch.io/embed-upload/20442416','https://itch.io'),
('https://cult-of-communication.itch.io/technical-debt','https://itch.io/embed-upload/18679141','https://itch.io'),
('https://blasin.itch.io/blindside','https://itch.io/embed-upload/17679371','https://itch.io'),
('https://befuddlebug.itch.io/impossible-journey-machine','https://itch.io/embed-upload/20244396','https://itch.io'),
('https://idnn.tv/play/thoon-run','https://idnn.tv/play/thoon-run','https://idnn.tv')
), changed AS (
 UPDATE ai_games g SET embed_url=t.embed_url,embed_origins=ARRAY[t.origin],embed_status='CANDIDATE',
 check_reason='AI_GAME_MANUAL_PLAY_REQUIRED',checked_at='2026-11-17T01:53:24.832851+00:00'::timestamptz,version=g.version+1,updated_at=now()
 FROM targets t WHERE g.play_url=t.play_url AND g.visibility<>'HIDDEN'
 AND g.embed_status IN ('BLOCKED','ERROR','UNCHECKED') AND (g.checked_at IS NULL OR g.checked_at<='2026-11-17T01:53:24.832851+00:00'::timestamptz)
 RETURNING g.id
)
INSERT INTO ai_game_audit(id,game_id,actor_id,action,note)
SELECT gen_random_uuid(),id,NULL,'CREATOR_PLAYER_RESOLVED',
 'Checked creator HTML5 player; source URL retained. No complete gameplay verification claimed.' FROM changed;

UPDATE ai_games SET creator='',creator_url=NULL,version=version+1,updated_at=now()
WHERE lower(creator) IN ('ai8games','tryaigame');
