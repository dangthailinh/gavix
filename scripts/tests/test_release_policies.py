import importlib.util
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch


def load(name, filename):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).parents[1] / filename)
    value = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(value)
    return value


release = load('release_images', 'release-images.py')
backup = load('gavix_backup', 'backup.py')


class ReleasePolicies(unittest.TestCase):
    def test_foreign_revision_source_or_platform_is_rejected(self):
        good = {'Os': 'linux', 'Architecture': 'amd64', 'Config': {'Labels': {
            'org.opencontainers.image.source': release.SOURCE,
            'org.opencontainers.image.revision': 'a' * 40}}}
        release.validate_image(good, 'a' * 40)
        with self.assertRaises(ValueError):
            release.validate_image(good, 'b' * 40)
        good['Architecture'] = 'arm64'
        with self.assertRaises(ValueError):
            release.validate_image(good, 'a' * 40)
        good['Architecture'] = 'amd64'
        good['Config']['Labels']['org.opencontainers.image.source'] = 'https://github.com/other/repo'
        with self.assertRaises(ValueError):
            release.validate_image(good, 'a' * 40)

    def test_registry_outage_or_denial_is_not_a_missing_image(self):
        for message in ['unauthorized', 'denied', 'timeout', 'connection refused', 'toomanyrequests']:
            with patch.object(release.subprocess, 'run') as call:
                call.return_value.returncode = 1
                call.return_value.stderr = message
                with self.assertRaises(RuntimeError):
                    release.remote_exists('ghcr.io/dangthailinh/gavix-api:sha-' + 'a' * 40)

    def test_backup_never_targets_an_unrelated_project(self):
        with patch.object(backup, 'run') as command:
            with self.assertRaises(ValueError):
                backup.container_for('another-app')
            command.assert_not_called()

    def test_retention_preserves_other_kinds_and_incomplete_dumps(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            for i in range(10):
                (root / f'daily-{i:02}.dump').touch()
            (root / 'pre-deploy-01.dump').touch()
            (root / 'daily-00.partial').touch()
            backup.rotate(root, 'daily', 7)
            self.assertEqual(len(list(root.glob('daily-*.dump'))), 7)
            self.assertTrue((root / 'pre-deploy-01.dump').exists())
            self.assertTrue((root / 'daily-00.partial').exists())


if __name__ == '__main__':
    unittest.main()
