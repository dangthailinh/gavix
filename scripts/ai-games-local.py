"""Operate the AI catalog on an explicitly named local copy, without a web admin session.

Uses the existing PostgreSQL Docker container. No credentials or sessions are fabricated.
Review files are operator decisions backed by browser evidence, not HTTP success guesses.
"""
import argparse
import json
import subprocess
from pathlib import Path


def query(database, sql, values=None, container="gavix-postgres-1"):
    if not database.startswith('gavix_ai_local_') or not database.replace('_', '').isalnum():
        raise ValueError('Only an isolated gavix_ai_local_* database is allowed')
    if not container.startswith('gavix-') or not all(c.isalnum() or c == '-' for c in container):
        raise ValueError('Only a named gavix-* local container is allowed')
    command = ['docker', 'exec', '-i', container, 'psql', '-X', '-q', '-A', '-t',
               '-U', 'postgres', '-d', database, '-v', 'ON_ERROR_STOP=1']
    for key, value in (values or {}).items():
        command.extend(['-v', key + '=' + json.dumps(value, ensure_ascii=False)])
    result = subprocess.run(command, input=sql, text=True, encoding='utf-8', capture_output=True)
    if result.returncode:
        raise RuntimeError(result.stderr.strip())
    return result.stdout.strip()


SCAN = """
BEGIN;
SET LOCAL lock_timeout='5s';
SELECT pg_advisory_xact_lock(1160001);
WITH jobs AS (
  INSERT INTO ai_game_import_jobs(id,source)
  SELECT gen_random_uuid(),v.source FROM (VALUES ('TRYAIGAME'),('AI8GAMES')) v(source)
  WHERE NOT EXISTS (SELECT 1 FROM ai_game_import_jobs j WHERE j.source=v.source AND j.state='RUNNING')
  RETURNING id,source
)
INSERT INTO ai_game_import_items(id,job_id,kind,url)
SELECT gen_random_uuid(),id,'CATALOG',CASE source WHEN 'TRYAIGAME' THEN 'https://tryaigame.com/' ELSE 'https://ai8games.com/' END FROM jobs;
COMMIT;
"""

STATUS = """
SELECT json_build_object('jobs',COALESCE((SELECT json_agg(j) FROM
  (SELECT id,source,state,added,updated,excluded,errors,
   (SELECT count(*) FROM ai_game_import_items i WHERE i.job_id=j.id) total,
   (SELECT count(*) FROM ai_game_import_items i WHERE i.job_id=j.id AND i.state IN ('DONE','ERROR')) completed
   FROM ai_game_import_jobs j ORDER BY created_at DESC LIMIT 4) j),'[]'::json),
  'games',(SELECT count(*) FROM ai_games),
  'states',COALESCE((SELECT json_agg(s) FROM (SELECT embed_status,visibility,count(*) FROM ai_games GROUP BY 1,2) s),'[]'::json));
"""

RECHECK_UNAVAILABLE = """
BEGIN;
SET LOCAL lock_timeout='5s';
SELECT pg_advisory_xact_lock(1160001);
WITH selected AS (
 SELECT g.id,g.play_url,(SELECT source FROM ai_game_sources s WHERE s.game_id=g.id ORDER BY source LIMIT 1) source
 FROM ai_games g WHERE g.embed_status IN ('ERROR','BLOCKED','UNCHECKED') AND g.visibility<>'HIDDEN'
), jobs AS (
 INSERT INTO ai_game_import_jobs(id,source)
 SELECT gen_random_uuid(),source FROM (SELECT DISTINCT source FROM selected) s
 WHERE source IS NOT NULL AND NOT EXISTS (SELECT FROM ai_game_import_jobs j WHERE j.source=s.source AND j.state='RUNNING')
 RETURNING id,source
)
INSERT INTO ai_game_import_items(id,job_id,kind,url,game_id)
SELECT gen_random_uuid(),j.id,'CHECK',s.play_url,s.id FROM selected s JOIN jobs j USING(source);
COMMIT;
"""

EXPORT = """
SELECT COALESCE(json_agg(g),'[]'::json) FROM (
 SELECT g.*,COALESCE((SELECT json_agg(s) FROM ai_game_sources s WHERE s.game_id=g.id),'[]'::json) sources
 FROM ai_games g ORDER BY g.created_at,g.id
) g;
"""

REVIEW = """
BEGIN;
SET LOCAL lock_timeout='5s';
CREATE TEMP TABLE decisions AS SELECT * FROM jsonb_to_recordset(:'decisions'::jsonb)
 AS r(id uuid,play_url text,version bigint,approved boolean,note text);
DO $$ BEGIN
 IF NOT EXISTS(SELECT FROM decisions) OR EXISTS(SELECT id FROM decisions GROUP BY id HAVING count(*)>1)
   THEN RAISE EXCEPTION 'Empty or duplicate decisions'; END IF;
 PERFORM g.id FROM ai_games g JOIN decisions d USING(id) ORDER BY g.id FOR UPDATE OF g;
 IF EXISTS(SELECT FROM decisions d LEFT JOIN ai_games g USING(id)
   WHERE g.id IS NULL OR d.play_url IS DISTINCT FROM g.play_url OR d.version IS DISTINCT FROM g.version
     OR d.approved IS NULL OR d.note IS NULL OR length(trim(d.note)) NOT BETWEEN 10 AND 1000
     OR (d.approved AND (g.embed_status NOT IN ('CANDIDATE','VERIFIED') OR g.visibility='HIDDEN'
       OR g.access_status IN ('LOGIN','PAID') OR cardinality(g.embed_origins)=0
       OR g.checked_at IS NULL OR g.checked_at<now()-interval '24 hours')))
   THEN RAISE EXCEPTION 'Stale or ineligible review; export/check again before approval'; END IF;
END $$;
INSERT INTO ai_game_audit(id,game_id,actor_id,action,note)
 SELECT gen_random_uuid(),id,NULL,CASE WHEN approved THEN 'OPERATOR_PUBLISHED' ELSE 'OPERATOR_HELD' END,note FROM decisions;
UPDATE ai_games g SET visibility=CASE WHEN d.approved THEN 'PUBLISHED' WHEN g.visibility='HIDDEN' THEN 'HIDDEN' ELSE 'DRAFT' END,
 embed_status=CASE WHEN d.approved THEN 'VERIFIED' ELSE g.embed_status END,
 access_status=CASE WHEN d.approved THEN 'FREE' ELSE g.access_status END,
 check_reason=CASE WHEN d.approved THEN NULL ELSE g.check_reason END,
 version=g.version+1,updated_at=now()
FROM decisions d WHERE g.id=d.id;
COMMIT;
"""

PUBLISH_ALL = """
BEGIN;
SET LOCAL lock_timeout='5s';
CREATE TEMP TABLE requested AS SELECT * FROM jsonb_to_recordset(:'catalog'::jsonb)
 AS r(id uuid,play_url text,version bigint);
DO $$ BEGIN
 IF NOT EXISTS(SELECT FROM requested) OR EXISTS(SELECT id FROM requested GROUP BY id HAVING count(*)>1)
   THEN RAISE EXCEPTION 'Empty or duplicate snapshot'; END IF;
 PERFORM g.id FROM ai_games g JOIN requested r USING(id) ORDER BY g.id FOR UPDATE OF g;
 IF EXISTS(SELECT FROM requested r LEFT JOIN ai_games g USING(id)
   WHERE g.id IS NULL OR r.play_url IS DISTINCT FROM g.play_url OR r.version IS DISTINCT FROM g.version)
   THEN RAISE EXCEPTION 'Stale snapshot; export again'; END IF;
END $$;
WITH changed AS (
 UPDATE ai_games g SET visibility='PUBLISHED',version=g.version+1,updated_at=now()
 FROM requested r WHERE g.id=r.id AND g.visibility='DRAFT' RETURNING g.id
)
INSERT INTO ai_game_audit(id,game_id,actor_id,action,note)
SELECT gen_random_uuid(),id,NULL,'OWNER_PUBLISHED_WITHOUT_REVIEW',
 'Owner requested publication without manual moderation; existing embed checks and play evidence are unchanged.' FROM changed;
COMMIT;
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--database', required=True)
    parser.add_argument('--container', default='gavix-postgres-1')
    parser.add_argument('action', choices=['scan', 'status', 'export', 'review', 'publish-all', 'recheck-unavailable'])
    parser.add_argument('--file', type=Path)
    args = parser.parse_args()
    if args.action == 'scan':
        query(args.database, SCAN, container=args.container)
        print(query(args.database, STATUS, container=args.container))
    elif args.action == 'status':
        print(query(args.database, STATUS, container=args.container))
    elif args.action == 'recheck-unavailable':
        query(args.database, RECHECK_UNAVAILABLE, container=args.container)
        print(query(args.database, STATUS, container=args.container))
    elif args.action == 'export':
        if not args.file:
            parser.error('export requires --file')
        args.file.parent.mkdir(parents=True, exist_ok=True)
        result = json.loads(query(args.database, EXPORT, container=args.container))
        args.file.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
        print(json.dumps({'games': len(result), 'file': str(args.file)}))
    elif args.action == 'publish-all':
        if not args.file:
            parser.error('publish-all requires --file with a current exported catalog; preserves hidden games')
        catalog=json.loads(args.file.read_text(encoding='utf-8'))
        query(args.database,PUBLISH_ALL,{'catalog':catalog},args.container)
        print(query(args.database,STATUS,container=args.container))
    else:
        if not args.file:
            parser.error('review requires --file with explicit, evidence-backed operator decisions')
        decisions = json.loads(args.file.read_text(encoding='utf-8'))
        query(args.database, REVIEW, {'decisions': decisions},args.container)
        print(query(args.database, STATUS, container=args.container))


if __name__ == '__main__':
    main()
