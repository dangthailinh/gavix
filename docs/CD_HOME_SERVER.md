# Gavix CD on Home Server

`main` runs **Publish Gavix images** once. Its reusable job runs the existing quality gates, builds the three application images, exercises both local and server Compose configurations, and restores a database backup into an isolated PostgreSQL container before publishing. PRs call the same job without registry credentials or write permissions.

Images are `ghcr.io/dangthailinh/gavix-{api,web,proxy}:sha-<full commit SHA>`, with OCI source/revision labels. A failed publication is not a deployable release. Re-running a successful publication reuses and tests the immutable images; it refuses to overwrite a different image. Home Server must verify all three digests against the successful main workflow and deploy by digest.

## Operator setup

Install the reviewed `infra/compose/compose.production.yaml`, `infra/postgres/init-app.sh`, and `scripts/backup.py` under `/opt/gavix`, preserving their relative paths. The operator must authorize this root and application identity in the worker configuration before registration. API requests cannot grant filesystem access.

Create a root-owned environment file on the server containing distinct generated `POSTGRES_PASSWORD` and `GAVIX_DB_PASSWORD`, plus the dedicated `GAVIX_TUNNEL_TOKEN`. Use mode 0640 with the dedicated `home-admin-worker` group so the unprivileged deployment worker can read it; only root may modify it. Keep the Cloudflare management token root-owned mode 0600. Supply approved `API_IMAGE`, `WEB_IMAGE`, and `PROXY_IMAGE` digest references. Never commit this file or place these credentials in GitHub Actions. Package-read credentials also stay on the server.

Include `COMPOSE_PROFILES=edge` in that operator-owned environment file. The worker uses the same file for Compose inspection and application updates; without this setting, `docker compose config` omits the tunnel and the registered five-service plan fails validation. This only selects the complete configuration: deployments still target `api`, `web`, and `proxy` explicitly and do not restart the tunnel or database.

The API and worker may have separate encryption keys. For an operator-bound application, the worker reads only the authorized local environment file and must not decrypt or merge API-supplied secrets. Keep the existing behavior for applications that do not have an operator binding.

Keep manifests and scripts owned by root. Authorize `/opt/gavix/.runtime` as a worker-owned mode-0700 temporary directory in the operator policy; the worker only writes generated Compose files there. Grant the service write access to that directory and `/var/lib/gavix/backups`, while keeping the rest of `/opt/gavix` read-only. The worker's Access service credential and operator policy may use root:`home-admin-worker` mode 0640; do not grant the API or application containers access to these files.

Bootstrap PostgreSQL and the `edge` profile tunnel once. After a new PostgreSQL volume becomes ready, execute the reviewed `infra/postgres/init-app.sh` inside the database container via stdin to create the application role, before starting API/web/proxy. This initialization must run only once; existing roles and volumes must be preserved. The CI override mounts the same initializer into its disposable database. Subsequent deployments update only `api`, `web`, and `proxy` with `--no-deps --no-build`. PostgreSQL has a dedicated volume and non-superuser application role. The stack exposes no host ports. Its total service memory ceiling is 3328 MiB; temporary backup restore verification needs additional memory.

Route `gavix.khanhlab.id.vn` through the dedicated Cloudflare Tunnel to `http://proxy:8080` with the matching HTTP Host header. Protect it with the selected Access user group and a separate Service Auth policy for the health-check service token. The worker owns that token; application containers and CI do not receive it. Public origin is HTTPS, `__Host-gavix-session` is Secure/HttpOnly, Swagger is disabled, and password/OAuth login remains disabled until separately configured.

## Backups and recovery

Install the included `gavix-backup.service` and `.timer`. Daily backups retain seven completed dumps. The deployment worker takes a pre-deploy backup and retains the last two. Run `python3 -B /opt/gavix/scripts/backup.py verify` to restore into an isolated temporary database; it never restores over application data. These are local backups, without an off-server copy.

Only application images may roll back automatically after container/API failure. Migration failure requires operator intervention; no schema downgrade or automatic data restore is permitted. Access/DNS failures must be reported separately from container health and must not roll back a healthy application. First deployment has no previous image set to restore.

## Acceptance evidence

Implementation is not proof of deployment. Record the successful workflow run, all three registry/runtime digests, dashboard SHA/history/logs, database role and restore verification, authenticated and unauthenticated Access checks, desktop/mobile browser evidence, and one controlled subsequent automatic release. Verify replay of the same release does not deploy again. Enable automatic deployment only after the first release passes these checks.

## Password account activation

Production Compose now passes optional password/Turnstile/SMTP and Google/GitHub settings from the operator-owned environment. Defaults remain disabled. Merge only the auth fields from `infra/compose/auth.production.env.example` into the existing file, preserving database/tunnel/image values and its permissions. Follow [PASSWORD_AUTH_SETUP.md](PASSWORD_AUTH_SETUP.md); enabling HTTPS password auth requires mail jobs, a real sender/SMTP host and mandatory TLS with certificate identity verification. Deploying code does not supply provider keys or prove mail delivery.
