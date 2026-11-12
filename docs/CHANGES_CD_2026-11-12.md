# CD preparation — 2026-11-12

- Split read-only PR checks and main publication around one reusable quality job.
- Add verified, SHA-tagged GHCR API/web/proxy images and a versioned production proxy.
- Add an isolated server manifest, secure-cookie/disabled-Swagger smoke checks, and scoped PostgreSQL backups with disposable restore verification.
- Preserve the application API, schema, and disabled authentication features.

Local verification: four release/backup policy tests, `actionlint`, and `git diff --check` passed. Full frontend/backend checks, both Docker smoke configurations and isolated PostgreSQL restore passed on GitHub-hosted CI for commits 503c802 and 2021ac6 (runs 43235914973 and 43237989900). Home Server/dashboard integration and live deployment evidence remain pending; this change log does not claim production rollout.
