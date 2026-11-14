"""Scoped Gavix PostgreSQL backups; restore verification always uses a disposable DB."""
import argparse
from datetime import datetime, timezone
import os
from pathlib import Path
import re
import subprocess
import time
import uuid


def run(*args, **kwargs):
    return subprocess.run(args, check=True, **kwargs)


def container_for(project):
    if not re.fullmatch(r'gavix(?:-server-ci)?', project):
        raise ValueError('Only the Gavix or isolated CI project can be backed up')
    ids = run('docker', 'ps', '-q', '--filter', 'label=com.docker.compose.project=' + project,
              '--filter', 'label=com.docker.compose.service=postgres', capture_output=True, text=True).stdout.split()
    if len(ids) != 1:
        raise RuntimeError('Expected exactly one running Gavix database')
    return ids[0]


def rotate(directory, kind, retain):
    files = sorted(directory.glob(kind + '-*.dump'))
    for path in files[:-retain]:
        if path.is_symlink() or path.resolve().parent != directory.resolve() or not path.is_file():
            raise ValueError('Unsafe backup path')
        path.unlink()


def backup(container, directory, kind):
    if not directory.is_absolute() or directory.is_symlink():
        raise ValueError('Backup directory must be an absolute non-symlink path')
    directory.mkdir(parents=True, exist_ok=True, mode=0o700)
    os.chmod(directory, 0o700)
    name = kind + '-' + datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    temporary = directory / (name + '.partial')
    final = directory / (name + '.dump')
    try:
        fd = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, 'wb') as stream:
            run('docker', 'exec', container, 'pg_dump', '-U', 'postgres', '-d', 'gavix', '-Fc', stdout=stream)
            stream.flush()
            os.fsync(stream.fileno())
        if temporary.stat().st_size == 0:
            raise RuntimeError('Empty database backup')
        with temporary.open('rb') as stream:
            run('docker', 'exec', '-i', container, 'pg_restore', '--list', stdin=stream, stdout=subprocess.DEVNULL)
        os.replace(temporary, final)
        rotate(directory, kind, 7 if kind == 'daily' else 2)
        return final
    finally:
        temporary.unlink(missing_ok=True)


def community_fingerprint(container, database):
    # Fixed table allowlist. Only used by the isolated CI drill while writers are stopped.
    tables = ('games', 'game_releases', 'game_library', 'game_reviews', 'game_comments', 'developer_follows', 'community_reports',
              'game_drafts', 'studio_media', 'release_events', 'game_preview_grants')
    parts = []
    for table in tables:
        parts.append("'" + table + "', (SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY to_jsonb(t)::text),'[]'::jsonb) FROM public." + table + " t)")
    query = 'SELECT md5(jsonb_build_object(' + ','.join(parts) + ')::text)'
    return run('docker', 'exec', container, 'psql', '-U', 'postgres', '-d', database,
               '-v', 'ON_ERROR_STOP=1', '-At', '-c', query, capture_output=True, text=True).stdout.strip()


def verify_restore(source, dump, expected_community=None):
    name = 'gavix-restore-' + uuid.uuid4().hex
    image = run('docker', 'inspect', '--format={{.Image}}', source, capture_output=True, text=True).stdout.strip()
    created = False
    try:
        run('docker', 'run', '-d', '--name', name, '--network', 'none', '--memory', '512m', '--pids-limit', '128',
            '--tmpfs', '/var/lib/postgresql:rw,size=512m', '-e', 'POSTGRES_HOST_AUTH_METHOD=trust',
            '-e', 'POSTGRES_DB=gavix_restore_test', image, stdout=subprocess.DEVNULL)
        created = True
        for _ in range(60):
            ready = subprocess.run(['docker', 'exec', name, 'pg_isready', '-U', 'postgres', '-d', 'gavix_restore_test'],
                                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            if ready.returncode == 0:
                break
            time.sleep(1)
        else:
            raise RuntimeError('Disposable restore database did not become ready')
        with dump.open('rb') as stream:
            run('docker', 'exec', '-i', name, 'pg_restore', '--exit-on-error', '--no-owner', '--no-acl',
                '-U', 'postgres', '-d', 'gavix_restore_test', stdin=stream)
        result = run('docker', 'exec', name, 'psql', '-U', 'postgres', '-d', 'gavix_restore_test', '-At',
                     '-c', 'SELECT count(*) FROM public.flyway_schema_history WHERE success', capture_output=True, text=True)
        if int(result.stdout.strip()) < 1:
            raise RuntimeError('Restored database has no successful application migrations')
        if expected_community is not None and community_fingerprint(name, 'gavix_restore_test') != expected_community:
            raise RuntimeError('Restored community data differs from the isolated fixture snapshot')
        print('Backup restored successfully into isolated gavix_restore_test')
    finally:
        if created:
            run('docker', 'rm', '-f', name, stdout=subprocess.DEVNULL)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project', default='gavix')
    parser.add_argument('--output', type=Path, default=Path('/var/lib/gavix/backups'))
    parser.add_argument('operation', choices=['daily', 'pre-deploy', 'verify'])
    args = parser.parse_args()
    source = container_for(args.project)
    dump = backup(source, args.output, 'daily' if args.operation in ['daily', 'verify'] else 'pre-deploy')
    if args.operation == 'verify':
        verify_restore(source, dump)
    print('Gavix backup complete:', dump.name)


if __name__ == '__main__':
    main()
