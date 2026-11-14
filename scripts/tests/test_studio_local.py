"""Validate local Compose isolation with synthetic values and no service mutations."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
SECRET_KEYS = (
    "DATABASE_PASSWORD", "GAVIX_DB_PASSWORD", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET",
    "GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET", "GAVIX_DRIVE_CLIENT_ID",
    "GAVIX_DRIVE_CLIENT_SECRET", "GAVIX_DRIVE_REFRESH_TOKEN", "GAVIX_DRIVE_FOLDER_ID",
    "GAVIX_DRIVE_UPLOAD_KEY",
)


def render(overrides):
    env = {key: value for key, value in os.environ.items()
           if not key.startswith(("GAVIX_", "GOOGLE_", "GITHUB_", "DATABASE_", "POSTGRES_", "COMPOSE_"))}
    env.update(overrides)
    with tempfile.TemporaryDirectory() as folder:
        empty = Path(folder) / "empty.env"
        empty.touch()
        return subprocess.run(
            ["docker", "compose", "--env-file", str(empty), "-p", "gavix-studio-config-test",
             "-f", str(ROOT / "infra/compose/studio-local.yaml"), "config", "--format", "json"],
            cwd=ROOT, env=env, text=True, capture_output=True, check=False,
        )


class LocalComposeTests(unittest.TestCase):
    def test_database_must_be_explicitly_selected(self):
        result = render({})
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("GAVIX_LOCAL_DATABASE_NAME", result.stderr)

    def test_defaults_keep_storage_closed_and_networks_isolated(self):
        result = render({"GAVIX_LOCAL_DATABASE_NAME": "gavix_local_config_test"})
        self.assertEqual(result.returncode, 0, result.stderr)
        config = json.loads(result.stdout)
        services = config["services"]
        api = services["api"]["environment"]
        self.assertEqual(api["GAVIX_DRIVE_ENABLED"], "false")
        self.assertEqual(api["GAVIX_DRIVE_SCAN_ENABLED"], "false")
        self.assertEqual(api["GAVIX_PUBLIC_ORIGIN"], "http://127.0.0.1:3000")
        self.assertEqual(api["GAVIX_GAME_ORIGIN"], "http://localhost:8091")
        self.assertEqual(api["GAVIX_DRIVE_SCANNER_HOST"], "scanner")
        self.assertTrue(config["networks"]["scan"]["internal"])
        self.assertEqual(set(services["scanner"]["networks"]), {"scan"})
        self.assertFalse(services["scanner"].get("ports"))
        for name in ("api", "game-gateway"):
            self.assertTrue(all(port["host_ip"] == "127.0.0.1" for port in services[name]["ports"]))
        game_volume = next(volume for volume in services["game-gateway"]["volumes"]
                           if volume["target"] == "/srv/games")
        self.assertTrue(game_volume["read_only"])
        self.assertTrue(services["api"]["read_only"])
        self.assertNotIn("postgres", services)  # Existing database must not be replaced.

    def test_credentials_reach_only_the_api(self):
        values = {name: "fixture-" + name.lower() for name in SECRET_KEYS if name != "GAVIX_DB_PASSWORD"}
        values["GAVIX_LOCAL_DATABASE_NAME"] = "gavix_local_config_test"
        result = render(values)
        self.assertEqual(result.returncode, 0, result.stderr)
        services = json.loads(result.stdout)["services"]
        for name, value in values.items():
            if name in SECRET_KEYS:
                self.assertEqual(services["api"]["environment"][name], value)
        for name, service in services.items():
            if name != "api":
                self.assertFalse(set(SECRET_KEYS).intersection(service.get("environment", {})), name)


if __name__ == "__main__":
    unittest.main()
