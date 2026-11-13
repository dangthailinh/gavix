"""Grant ADMIN to existing verified Gavix accounts. Preview only unless --apply is set."""
import argparse
import json
import subprocess


SQL = r"""
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
CREATE TEMP TABLE requested_admin_emails (
    email text PRIMARY KEY CHECK (length(email) BETWEEN 3 AND 254)
) ON COMMIT DROP;
INSERT INTO requested_admin_emails
SELECT value FROM jsonb_array_elements_text(:'emails_json'::jsonb);

DO $$
BEGIN
    -- Serialize concurrent grants and account changes in stable user-ID order.
    PERFORM u.id FROM public.users u
    JOIN requested_admin_emails r ON r.email = u.email_normalized
    ORDER BY u.id FOR UPDATE OF u;
    IF NOT EXISTS (SELECT FROM requested_admin_emails) OR EXISTS (
        SELECT FROM requested_admin_emails r
        LEFT JOIN public.users u ON u.email_normalized = r.email
        WHERE u.id IS NULL OR u.status <> 'ACTIVE' OR u.email_verified_at IS NULL
    ) THEN
        RAISE EXCEPTION 'Every requested email must belong to an existing ACTIVE account with verified email; nothing was changed';
    END IF;
END $$;

CREATE TEMP TABLE new_admins ON COMMIT DROP AS
SELECT u.id FROM public.users u
JOIN requested_admin_emails r ON r.email = u.email_normalized
WHERE NOT EXISTS (
    SELECT FROM public.user_roles ur WHERE ur.user_id = u.id AND ur.role = 'ADMIN'
);

\if :apply
INSERT INTO public.user_roles (user_id, role) SELECT id, 'ADMIN' FROM new_admins;
UPDATE public.users u
SET auth_version = u.auth_version + 1, lock_version = u.lock_version + 1, updated_at = now()
FROM new_admins n WHERE u.id = n.id;
DELETE FROM public.spring_session s USING new_admins n WHERE s.principal_name = n.id::text;
\endif

SELECT u.id, u.email, u.status, u.auth_version,
    ARRAY(SELECT ur.role FROM public.user_roles ur WHERE ur.user_id = u.id ORDER BY ur.role) AS roles,
    EXISTS(SELECT FROM new_admins n WHERE n.id = u.id) AS needs_grant_before_run,
    (SELECT count(*) FROM public.spring_session s WHERE s.principal_name = u.id::text) AS sessions
FROM public.users u JOIN requested_admin_emails r ON r.email = u.email_normalized
ORDER BY u.id;
\if :apply
COMMIT;
\else
ROLLBACK;
\endif
"""


def normalize_emails(values):
    emails = sorted({value.strip().lower() for value in values})
    if not 1 <= len(emails) <= 20:
        raise ValueError('Specify between 1 and 20 distinct account emails')
    if any(not 3 <= len(email) <= 254 or email.count('@') != 1
           or any(char.isspace() or ord(char) < 32 for char in email) for email in emails):
        raise ValueError('Invalid account email')
    return emails


def container_for(project):
    if project not in ('gavix', 'gavix-server-ci'):
        raise ValueError('Only the Gavix or isolated CI project can be targeted')
    result = subprocess.run([
        'docker', 'ps', '-q', '--filter', 'label=com.docker.compose.project=' + project,
        '--filter', 'label=com.docker.compose.service=postgres',
    ], check=True, capture_output=True, text=True)
    containers = result.stdout.split()
    if len(containers) != 1:
        raise RuntimeError('Expected exactly one running Gavix PostgreSQL container')
    return containers[0]


def grant(container, emails, apply=False):
    # psql quotes :'emails_json' as a SQL literal; never interpolate email into SQL.
    return subprocess.run([
        'docker', 'exec', '-i', container, 'psql', '-X', '-U', 'postgres', '-d', 'gavix',
        '-v', 'ON_ERROR_STOP=1', '-v', 'emails_json=' + json.dumps(normalize_emails(emails)),
        '-v', 'apply=' + str(apply).lower(),
    ], input=SQL, text=True, capture_output=True, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project', default='gavix', choices=['gavix', 'gavix-server-ci'])
    parser.add_argument('--email', action='append', required=True, help='Exact existing email; repeat for a batch')
    parser.add_argument('--apply', action='store_true', help='Commit the grant and invalidate previous sessions')
    args = parser.parse_args()
    try:
        emails = normalize_emails(args.email)
        container = container_for(args.project)
        print(('APPLY' if args.apply else 'PREVIEW') + ' project=' + args.project + ' database=gavix', flush=True)
        result = grant(container, emails, args.apply)
        print(result.stdout)
        print('Committed successfully. Newly granted admins must log in again.' if args.apply
              else 'Preview only: no changes committed. Use --apply to grant ADMIN.')
    except subprocess.CalledProcessError as error:
        parser.exit(1, (error.stderr or 'Database command failed') + '\n')
    except (OSError, ValueError, RuntimeError) as error:
        parser.exit(1, str(error) + '\n')


if __name__ == '__main__':
    main()
