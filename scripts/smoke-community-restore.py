"""Generate disposable community data, then verify every persisted field survives pg_dump/restore."""
import os
from pathlib import Path
import uuid
from backup import backup, community_fingerprint, container_for, run, verify_restore


def main():
    if os.environ.get('GITHUB_ACTIONS') != 'true':
        raise RuntimeError('This drill runs only in the disposable GitHub Actions server stack')
    source = container_for('gavix-server-ci')

    def sql(statement):
        return run('docker', 'exec', '-i', source, 'psql', '-U', 'postgres', '-d', 'gavix',
                   '-v', 'ON_ERROR_STOP=1', '-At', input=statement, text=True, capture_output=True).stdout.strip()

    if sql('SELECT count(*) FROM users') != '0':
        raise RuntimeError('Refuse to seed a database containing users')
    owner, reader, game, release, review, comment, report = [str(uuid.uuid4()) for _ in range(7)]
    try:
        sql(f"""BEGIN;
            INSERT INTO users(id,handle,display_name,preferred_locale) VALUES
              ('{owner}','restore_creator','Restore creator','vi'),('{reader}','restore_reader','Restore reader','en');
            INSERT INTO games(id,owner_id) VALUES ('{game}','{owner}');
            INSERT INTO game_releases(id,game_id,owner_id,client_request_id,title,description,category,platform,
              ai_assisted,version_label,file_name,file_bytes,sha256,storage_key,state)
              VALUES ('{release}','{game}','{owner}','{uuid.uuid4()}','Restore game','Isolated restore fixture','puzzle',
              'WINDOWS',false,'test','game.zip',1,'{'a'*64}','fixture-{release}','PUBLISHED');
            UPDATE games SET current_release_id='{release}' WHERE id='{game}';
            INSERT INTO game_library(user_id,game_id,title,platform) VALUES ('{reader}','{game}','Restore game','WINDOWS');
            INSERT INTO game_reviews(id,game_id,author_id,rating,body) VALUES ('{review}','{game}','{reader}',4,'Review survives restore');
            INSERT INTO game_comments(id,game_id,author_id,body) VALUES ('{comment}','{game}','{reader}','Comment survives restore');
            INSERT INTO developer_follows(user_id,developer_id) VALUES ('{reader}','{owner}');
            INSERT INTO community_reports(id,reporter_id,kind,target_id,reason) VALUES ('{report}','{owner}','review','{review}','Report survives restore');
            COMMIT;""")
        expected = community_fingerprint(source, 'gavix')
        dump = backup(source, Path(os.environ['RUNNER_TEMP']) / 'gavix-backups', 'pre-deploy')
        verify_restore(source, dump, expected_community=expected)
        print('Community restore drill passed: games, versions, library, reviews, comments, follows and reports match exactly.')
    finally:
        sql(f"""BEGIN;
            DELETE FROM community_reports WHERE id='{report}';
            DELETE FROM game_comments WHERE id='{comment}'; DELETE FROM game_reviews WHERE id='{review}';
            DELETE FROM game_library WHERE user_id='{reader}'; DELETE FROM developer_follows WHERE user_id='{reader}';
            UPDATE games SET current_release_id=NULL WHERE id='{game}';
            DELETE FROM game_releases WHERE id='{release}'; DELETE FROM games WHERE id='{game}';
            DELETE FROM users WHERE id IN ('{owner}','{reader}'); COMMIT;""")


if __name__ == '__main__':
    main()
