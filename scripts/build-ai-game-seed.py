"""Generate a reviewable Flyway snapshot from explicitly approved operator decisions.

All crawled metadata is included, with explicit reviewed visibility per game.
No account IDs, cookies, game bytes or local paths.
Run once after review is complete; never rewrite a migration already applied/shared.
"""
import argparse
import json
from pathlib import Path

cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--catalog',type=Path,required=True)
cli.add_argument('--decisions',type=Path,required=True)
cli.add_argument('--output',type=Path,required=True)
args=cli.parse_args()
if args.output.exists():raise SystemExit('Refusing to overwrite an existing migration')
catalog={g['id']:g for g in json.loads(args.catalog.read_text(encoding='utf-8'))}
review=json.loads(args.decisions.read_text(encoding='utf-8'))
games=[]
seen=set()
for decision in review:
    g=catalog[decision['id']]
    if decision['id'] in seen:raise SystemExit('Duplicate decision')
    seen.add(decision['id'])
    if (g['play_url']!=decision['play_url'] or not isinstance(decision['approved'],bool)
            or not 10<=len(decision.get('note','').strip())<=1000):
        raise SystemExit('Review does not match the checked URL')
    if decision['approved'] and (g['embed_status'] not in ('CANDIDATE','VERIFIED')
            or g['access_status'] in ('LOGIN','PAID') or g['visibility']=='HIDDEN'
            or not g['embed_origins'] or not g['checked_at']):
        raise SystemExit('Approved game is not eligible')
    allowed=('id','title','description','creator','creator_url','play_url','thumbnail_url','genres','models','languages','embed_origins','checked_at')
    row={key:g[key] for key in allowed}
    row['sources']=[{k:s[k] for k in ('source','source_id','source_url')} for s in g['sources']]
    row.update(visibility='PUBLISHED' if decision['approved'] else 'DRAFT',
               embed_status='VERIFIED' if decision['approved'] else g['embed_status'],
               access_status='FREE' if decision['approved'] else g['access_status'],
               check_reason=None if decision['approved'] else g['check_reason'],review_note=decision['note'])
    games.append(row)
if seen!=set(catalog):raise SystemExit('Every crawled game needs an explicit review decision')
games.sort(key=lambda g:g['id'])
payload=json.dumps(games,ensure_ascii=False,indent=2)
delimiter='$gavix_reviewed_catalog_20261116$'
if delimiter in payload:raise SystemExit('Unsafe SQL delimiter in metadata')
sql="""-- Public metadata reviewed on 2026-11-16; original game files stay with creators.
-- Existing rows, admin edits, hidden state and source ownership are preserved.
CREATE TEMP TABLE gavix_reviewed_ai_seed (data jsonb) ON COMMIT DROP;
INSERT INTO gavix_reviewed_ai_seed VALUES (
"""+delimiter+payload+delimiter+"""::jsonb);
WITH inserted AS (
  INSERT INTO ai_games(id,title,description,creator,creator_url,play_url,thumbnail_url,
    genres,models,languages,access_status,embed_status,embed_origins,checked_at,visibility,check_reason)
  SELECT x.id,x.title,x.description,x.creator,x.creator_url,x.play_url,x.thumbnail_url,
    x.genres,x.models,x.languages,x.access_status,x.embed_status,x.embed_origins,x.checked_at,x.visibility,x.check_reason
  FROM gavix_reviewed_ai_seed s, jsonb_to_recordset(s.data) AS x(
    id uuid,title text,description text,creator text,creator_url text,play_url text,thumbnail_url text,
    genres text[],models text[],languages text[],embed_origins text[],checked_at timestamptz,sources jsonb,
    access_status text,embed_status text,visibility text,check_reason text,review_note text)
  ON CONFLICT DO NOTHING RETURNING id
)
INSERT INTO ai_game_audit(id,game_id,actor_id,action,note)
SELECT gen_random_uuid(),i.id,NULL,'CURATED_IMPORT',item->>'review_note'
FROM inserted i CROSS JOIN gavix_reviewed_ai_seed s CROSS JOIN LATERAL jsonb_array_elements(s.data) item
WHERE i.id=(item->>'id')::uuid;
INSERT INTO ai_game_sources(source,source_id,game_id,source_url)
SELECT src->>'source',src->>'source_id',g.id,src->>'source_url'
FROM gavix_reviewed_ai_seed seed, jsonb_array_elements(seed.data) item
JOIN ai_games g ON g.play_url=item->>'play_url',
LATERAL jsonb_array_elements(item->'sources') src
ON CONFLICT(source,source_id) DO NOTHING;
"""
args.output.parent.mkdir(parents=True,exist_ok=True)
args.output.write_text(sql,encoding='utf-8')
print(json.dumps({'games':len(games),'approvedGames':sum(g['visibility']=='PUBLISHED' for g in games),'migration':str(args.output)}))
