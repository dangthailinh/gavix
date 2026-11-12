#!/bin/sh
set -eu
: "${DATABASE_PASSWORD:?Set DATABASE_PASSWORD or GAVIX_DB_PASSWORD before initializing PostgreSQL}"

# Only runs for a new volume. The app owns its database for Flyway, but is not
# a cluster superuser and cannot create other databases or roles.
psql --set=ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
\getenv app_user DATABASE_USERNAME
\getenv app_password DATABASE_PASSWORD
\getenv app_db POSTGRES_DB
CREATE ROLE :"app_user" LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD :'app_password';
ALTER DATABASE :"app_db" OWNER TO :"app_user";
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO :"app_user";
SQL
