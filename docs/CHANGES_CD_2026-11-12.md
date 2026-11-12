# CD preparation — 2026-11-12

- Split read-only PR checks and main publication around one reusable quality job.
- Add verified, SHA-tagged GHCR API/web/proxy images and a versioned production proxy.
- Add an isolated server manifest, secure-cookie/disabled-Swagger smoke checks, and scoped PostgreSQL backups with disposable restore verification.
- Preserve the application API, schema, and disabled authentication features.

Local verification: four release/backup policy tests, `actionlint`, and `git diff --check` passed. Full container and PostgreSQL checks run on GitHub-hosted CI. Home Server/dashboard integration and live deployment evidence remain pending; this change log does not claim production rollout.
