"""Render production Compose with synthetic inputs; never reads a real environment file or contacts a server."""
import json
import os
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
AUTH_KEYS = (
    'GAVIX_PASSWORD_AUTH_ENABLED', 'MAIL_JOBS_ENABLED', 'TURNSTILE_SITE_KEY', 'TURNSTILE_SECRET_KEY',
    'SMTP_HOST', 'SMTP_PORT', 'SMTP_USERNAME', 'SMTP_PASSWORD', 'SMTP_AUTH', 'SMTP_STARTTLS',
    'SMTP_STARTTLS_REQUIRED', 'SMTP_SSL', 'MAIL_FROM', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET',
    'GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET',
)


def render(overrides):
    env = {key: value for key, value in os.environ.items() if key not in AUTH_KEYS}
    env.update(POSTGRES_PASSWORD='fixture-db-admin', GAVIX_DB_PASSWORD='fixture-db-app',
               API_IMAGE='gavix-api:fixture', WEB_IMAGE='gavix-web:fixture', PROXY_IMAGE='gavix-proxy:fixture',
               GAVIX_TUNNEL_TOKEN='', COMPOSE_PROFILES='')
    env.update(overrides)
    with tempfile.TemporaryDirectory() as folder:
        empty = Path(folder) / 'empty.env'
        empty.touch()
        result = subprocess.run(['docker', 'compose', '--env-file', str(empty), '-f',
                                 str(ROOT / 'infra/compose/compose.production.yaml'), 'config', '--format', 'json'],
                                cwd=ROOT, env=env, check=True, text=True, capture_output=True)
        return json.loads(result.stdout)['services']


def main():
    default = render({})['api']['environment']
    assert default['GAVIX_PASSWORD_AUTH_ENABLED'] == 'false'
    assert default['MAIL_JOBS_ENABLED'] == 'false'
    for name in ('TURNSTILE_SECRET_KEY', 'GOOGLE_CLIENT_SECRET', 'GITHUB_CLIENT_SECRET', 'SMTP_PASSWORD'):
        assert default[name] == '', name
    inputs = dict(GAVIX_PASSWORD_AUTH_ENABLED='true', MAIL_JOBS_ENABLED='true',
                  TURNSTILE_SITE_KEY='fixture-site', TURNSTILE_SECRET_KEY='fixture-turnstile-secret',
                  SMTP_HOST='smtp.provider.test', SMTP_PORT='587', SMTP_USERNAME='fixture-user',
                  SMTP_PASSWORD='fixture-smtp-secret', SMTP_AUTH='true', SMTP_STARTTLS='true',
                  SMTP_STARTTLS_REQUIRED='true', SMTP_SSL='false', MAIL_FROM='sender@provider.test',
                  GOOGLE_CLIENT_ID='fixture-google', GOOGLE_CLIENT_SECRET='fixture-google-secret',
                  GITHUB_CLIENT_ID='fixture-github', GITHUB_CLIENT_SECRET='fixture-github-secret')
    enabled = render(inputs)
    for key, expected in inputs.items():
        assert enabled['api']['environment'][key] == expected, key + ' did not reach the API'
    for name in ('web', 'proxy', 'postgres'):
        assert not set(AUTH_KEYS).intersection(enabled[name].get('environment', {})), name + ' received auth configuration'
    print('Production auth configuration passed: safe defaults, operator overrides and API-only secrets.')


if __name__ == '__main__':
    main()
