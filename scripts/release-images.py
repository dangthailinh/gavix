"""Build, test elsewhere in this job, then publish an immutable Gavix image set."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess

REPOSITORY = 'dangthailinh/gavix'
SOURCE = 'https://github.com/' + REPOSITORY
DOCKERFILES = {'api': 'apps/backend/Dockerfile', 'web': 'apps/web/Dockerfile', 'proxy': 'infra/proxy/Dockerfile'}


def run(*args, capture=False):
    return subprocess.run(args, check=True, text=True, capture_output=capture)


def validate_image(image, sha):
    labels = image.get('Config', {}).get('Labels') or {}
    if (image.get('Os'), image.get('Architecture')) != ('linux', 'amd64'):
        raise ValueError('Release image must target linux/amd64')
    if labels.get('org.opencontainers.image.source') != SOURCE or labels.get('org.opencontainers.image.revision') != sha:
        raise ValueError('Release image source/revision does not match this commit')


def remote_exists(reference):
    result = subprocess.run(['docker', 'manifest', 'inspect', reference], text=True, capture_output=True)
    if result.returncode == 0:
        return True
    # Authentication, rate-limit, DNS and transport failures must stop publication.
    message = result.stderr.lower()
    if any(word in message for word in ['unauthorized', 'denied', 'timeout', 'toomanyrequests', 'rate limit']):
        raise RuntimeError('Registry lookup failed; refusing to replace an existing tag')
    if 'no such manifest' in message or 'manifest unknown' in message:
        return False
    raise RuntimeError('Registry lookup failed; refusing to assume the image is absent')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('operation', choices=['build', 'publish'])
    args = parser.parse_args()
    sha = os.environ['GAVIX_RELEASE_SHA']
    if not re.fullmatch('[0-9a-f]{40}', sha):
        raise ValueError('A complete commit SHA is required')
    publish = args.operation == 'publish'
    reuse = os.environ.get('GAVIX_REUSE_PUBLISHED') == 'true'
    if (publish or reuse) and (os.environ.get('GITHUB_REPOSITORY') != REPOSITORY or
            os.environ.get('GITHUB_REF') != 'refs/heads/main' or
            os.environ.get('GITHUB_EVENT_NAME') not in ['push', 'workflow_dispatch']):
        raise ValueError('Only a trusted main run can access release packages')
    digests = {}
    for service, dockerfile in DOCKERFILES.items():
        repository = f'ghcr.io/dangthailinh/gavix-{service}'
        reference = f'{repository}:sha-{sha}'
        if args.operation == 'build':
            if reuse and remote_exists(reference):
                run('docker', 'pull', reference)
            else:
                run('docker', 'build', '--platform', 'linux/amd64', '--label', 'org.opencontainers.image.source=' + SOURCE,
                    '--label', 'org.opencontainers.image.revision=' + sha, '-t', reference, '-f', dockerfile, '.')
        image = json.loads(run('docker', 'image', 'inspect', reference, capture=True).stdout)[0]
        validate_image(image, sha)
        if publish:
            exists = remote_exists(reference)
            if exists:
                local_id = image['Id']
                run('docker', 'pull', reference)
                current = json.loads(run('docker', 'image', 'inspect', reference, capture=True).stdout)[0]
                if current['Id'] != local_id:
                    raise RuntimeError('Immutable tag changed after testing; refusing publication')
            else:
                run('docker', 'push', reference)
            inspected = json.loads(run('docker', 'image', 'inspect', reference, capture=True).stdout)[0]
            digest = next((v.split('@', 1)[1] for v in inspected.get('RepoDigests', []) if v.startswith(repository + '@')), None)
            if not digest or not re.fullmatch('sha256:[0-9a-f]{64}', digest):
                raise RuntimeError('Published image digest is missing')
            digests[service] = digest
        elif os.environ.get('GITHUB_ENV'):
            with open(os.environ['GITHUB_ENV'], 'a', encoding='utf-8') as output:
                output.write(service.upper() + '_IMAGE=' + reference + '\n')
    if publish:
        manifest = {'repository': REPOSITORY, 'commitSha': sha, 'serviceDigests': digests}
        print(json.dumps(manifest))
        if os.environ.get('GITHUB_STEP_SUMMARY'):
            with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as output:
                output.write('Verified Gavix images (deployment is verified separately):\n```json\n' + json.dumps(manifest, indent=2) + '\n```\n')


if __name__ == '__main__':
    main()
