import importlib.util
from concurrent.futures import ThreadPoolExecutor
import os
from pathlib import Path
import subprocess
import time
import unittest
from unittest.mock import patch
import uuid


ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('grant_admin', ROOT / 'scripts/grant_admin.py')
admin = importlib.util.module_from_spec(spec)
spec.loader.exec_module(admin)


class AdminGrantPolicies(unittest.TestCase):
    def test_foreign_project_and_ambiguous_database_are_rejected(self):
        with patch.object(admin.subprocess, 'run') as command:
            with self.assertRaises(ValueError):
                admin.container_for('unrelated-app')
            command.assert_not_called()
            for containers in ('', 'first\nsecond\n'):
                command.return_value.stdout = containers
                with self.assertRaises(RuntimeError):
                    admin.container_for('gavix')

    def test_normalization_and_validation(self):
        self.assertEqual(admin.normalize_emails([' A@EXAMPLE.COM ', 'a@example.com']), ['a@example.com'])
        for emails in ([], [''], ['no-address'], ['a@b\ninvalid'], ['x@y@z'], ['x' * 255 + '@y']):
            with self.assertRaises(ValueError):
                admin.normalize_emails(emails)


@unittest.skipUnless(os.environ.get('GAVIX_ADMIN_INTEGRATION') == '1',
                     'Set GAVIX_ADMIN_INTEGRATION=1 for disposable PostgreSQL tests')
class AdminGrantPostgres(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.container = 'gavix-admin-test-' + uuid.uuid4().hex
        subprocess.run([
            'docker', 'run', '-d', '--name', cls.container, '--network', 'none',
            '--memory', '512m', '--pids-limit', '128', '--tmpfs', '/var/lib/postgresql:rw,size=512m',
            '-e', 'POSTGRES_HOST_AUTH_METHOD=trust', '-e', 'POSTGRES_DB=gavix', 'postgres:18.6-bookworm',
        ], check=True, capture_output=True, text=True)
        cls.addClassCleanup(lambda: subprocess.run(['docker', 'rm', '-f', cls.container],
                                                   check=True, capture_output=True))
        for _ in range(60):
            ready = subprocess.run(['docker', 'exec', cls.container, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres', '-d', 'gavix'],
                                   capture_output=True)
            if ready.returncode == 0:
                break
            time.sleep(1)
        else:
            raise RuntimeError('Disposable PostgreSQL did not start')
        migrations = ROOT / 'apps/backend/src/main/resources/db/migration'
        cls.sql((migrations / 'V202611120001__identity.sql').read_text()
                + (migrations / 'V202611120002__spring_session.sql').read_text())

    @classmethod
    def sql(cls, sql):
        return subprocess.run([
            'docker', 'exec', '-i', cls.container, 'psql', '-X', '-U', 'postgres', '-d', 'gavix',
            '-v', 'ON_ERROR_STOP=1', '-At',
        ], input=sql, text=True, capture_output=True, check=True).stdout.strip()

    def setUp(self):
        self.sql("""
            TRUNCATE users, spring_session CASCADE;
            INSERT INTO users (id,email,email_normalized,handle,display_name,preferred_locale,email_verified_at)
            SELECT ('00000000-0000-0000-0000-00000000000' || n)::uuid,
                'user' || n || '@example.com', 'user' || n || '@example.com',
                'user' || n, 'User ' || n, 'vi', now() FROM generate_series(1,3) n;
            INSERT INTO user_roles SELECT id,'USER' FROM users;
            INSERT INTO user_roles VALUES ('00000000-0000-0000-0000-000000000001','CREATOR');
            INSERT INTO spring_session
                (primary_id,session_id,creation_time,last_access_time,max_inactive_interval,expiry_time,principal_name)
            SELECT id::text,id::text,0,0,1800,9999999999999,id::text FROM users;
            INSERT INTO spring_session_attributes SELECT primary_id,'fixture',decode('00','hex') FROM spring_session;
        """)

    def snapshot(self):
        return self.sql("""
            SELECT jsonb_build_object(
                'users', (SELECT jsonb_agg(to_jsonb(u) ORDER BY id) FROM users u),
                'roles', (SELECT jsonb_agg(to_jsonb(r) ORDER BY user_id,role) FROM user_roles r),
                'sessions', (SELECT jsonb_agg(to_jsonb(s) ORDER BY primary_id) FROM spring_session s),
                'attributes', (SELECT jsonb_agg(to_jsonb(a) ORDER BY session_primary_id) FROM spring_session_attributes a));
        """)

    def test_preview_changes_nothing(self):
        before = self.snapshot()
        admin.grant(self.container, ['user1@example.com', 'user2@example.com'])
        self.assertEqual(self.snapshot(), before)

    def test_grant_preserves_roles_and_other_users_revokes_sessions_and_is_idempotent(self):
        result = admin.grant(self.container, ['USER1@EXAMPLE.COM', 'user2@example.com'], apply=True)
        self.assertIn('COMMIT', result.stdout)
        self.assertEqual(self.sql('SELECT email_normalized,auth_version,lock_version FROM users ORDER BY id'),
                         'user1@example.com|1|1\nuser2@example.com|1|1\nuser3@example.com|0|0')
        self.assertEqual(self.sql("SELECT role FROM user_roles WHERE user_id='00000000-0000-0000-0000-000000000001' ORDER BY role"),
                         'ADMIN\nCREATOR\nUSER')
        self.assertEqual(self.sql('SELECT principal_name FROM spring_session'), '00000000-0000-0000-0000-000000000003')
        self.assertEqual(self.sql('SELECT count(*) FROM spring_session_attributes'), '1')
        # A new authenticated admin session must survive an idempotent rerun.
        self.sql("""INSERT INTO spring_session
            VALUES ('10000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001',0,0,900,9999999999999,
                    '00000000-0000-0000-0000-000000000001');""")
        before = self.snapshot()
        admin.grant(self.container, ['user1@example.com', 'user2@example.com'], apply=True)
        self.assertEqual(self.snapshot(), before)

    def test_missing_inactive_or_unverified_account_aborts_whole_batch(self):
        for condition in ('missing', 'SUSPENDED', 'DELETION_PENDING', 'ANONYMIZED', 'unverified'):
            with self.subTest(condition=condition):
                self.setUp()
                if condition == 'unverified':
                    self.sql("UPDATE users SET email_verified_at=NULL WHERE email_normalized='user2@example.com'")
                elif condition != 'missing':
                    self.sql("UPDATE users SET status='" + condition + "' WHERE email_normalized='user2@example.com'")
                before = self.snapshot()
                target = 'missing@example.com' if condition == 'missing' else 'user2@example.com'
                with self.assertRaises(subprocess.CalledProcessError):
                    admin.grant(self.container, ['user1@example.com', target], apply=True)
                self.assertEqual(self.snapshot(), before)

    def test_email_is_a_literal_not_sql(self):
        before = self.snapshot()
        with self.assertRaises(subprocess.CalledProcessError):
            admin.grant(self.container, ["x');DELETE/**/FROM/**/users;--@example.com"], apply=True)
        self.assertEqual(self.snapshot(), before)

    def test_concurrent_grants_do_not_duplicate_roles_or_bump_version_twice(self):
        with ThreadPoolExecutor(max_workers=2) as pool:
            futures = [pool.submit(admin.grant, self.container, emails, True) for emails in (
                ['user1@example.com', 'user2@example.com'], ['user2@example.com', 'user1@example.com'])]
            for future in futures:
                future.result(timeout=40)
        self.assertEqual(self.sql("SELECT count(*) FROM user_roles WHERE role='ADMIN'"), '2')
        self.assertEqual(self.sql('SELECT auth_version FROM users ORDER BY id'), '1\n1\n0')

    def test_database_failure_rolls_back_roles_versions_and_sessions(self):
        self.sql("""CREATE FUNCTION reject_grant_test() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN RAISE EXCEPTION 'injected session failure'; END $$;
            CREATE TRIGGER reject_grant_test BEFORE DELETE ON spring_session
            FOR EACH ROW EXECUTE FUNCTION reject_grant_test();""")
        try:
            before = self.snapshot()
            with self.assertRaises(subprocess.CalledProcessError):
                admin.grant(self.container, ['user1@example.com', 'user2@example.com'], apply=True)
            self.assertEqual(self.snapshot(), before)
        finally:
            self.sql('DROP TRIGGER reject_grant_test ON spring_session; DROP FUNCTION reject_grant_test();')


if __name__ == '__main__':
    unittest.main()
