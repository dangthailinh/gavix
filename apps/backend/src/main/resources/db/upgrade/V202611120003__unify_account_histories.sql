-- One convergence migration for two immutable initializer histories.
-- Fresh/auth DB: db/migration + db/upgrade. Old UI PostgreSQL: db/legacy-ui + db/upgrade.
-- Never scan both initializer directories. See docs/MIGRATIONS.md before changing a shared DB.
ALTER TABLE users ADD COLUMN IF NOT EXISTS email varchar(254);
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_normalized varchar(254);
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at timestamptz;
ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_version bigint NOT NULL DEFAULT 0;
-- Legacy OAuth accounts may have no email or share an email across distinct identities.
-- Preserve them without synthesizing addresses or silently merging owners.
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;
ALTER TABLE users ALTER COLUMN email_normalized DROP NOT NULL;
ALTER TABLE users ALTER COLUMN display_name TYPE varchar(80);
ALTER TABLE users ALTER COLUMN bio TYPE varchar(1000);
ALTER TABLE users ALTER COLUMN status TYPE varchar(24);
ALTER TABLE users ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE users ALTER COLUMN updated_at SET DEFAULT now();
ALTER TABLE users DROP CONSTRAINT IF EXISTS valid_status;
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_status_check;
ALTER TABLE users ADD CONSTRAINT account_status_check CHECK (status IN ('ACTIVE','SUSPENDED','DELETION_PENDING','ANONYMIZED'));
CREATE UNIQUE INDEX IF NOT EXISTS users_email_normalized_key ON users(email_normalized);

ALTER TABLE oauth_identities ADD COLUMN IF NOT EXISTS id uuid DEFAULT gen_random_uuid();
ALTER TABLE oauth_identities ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE oauth_identities ADD COLUMN IF NOT EXISTS verified_email varchar(254);
ALTER TABLE oauth_identities ADD COLUMN IF NOT EXISTS connected_at timestamptz;
ALTER TABLE oauth_identities ADD COLUMN IF NOT EXISTS created_at timestamptz;
UPDATE oauth_identities SET created_at=coalesce(created_at,connected_at,now()),
    connected_at=coalesce(connected_at,created_at,now());
ALTER TABLE oauth_identities ALTER COLUMN created_at SET NOT NULL;
ALTER TABLE oauth_identities ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE oauth_identities ALTER COLUMN connected_at SET NOT NULL;
ALTER TABLE oauth_identities ALTER COLUMN connected_at SET DEFAULT now();
ALTER TABLE oauth_identities ALTER COLUMN id SET NOT NULL;
ALTER TABLE oauth_identities DROP CONSTRAINT oauth_identities_pkey;
ALTER TABLE oauth_identities ADD PRIMARY KEY (provider,subject);
ALTER TABLE oauth_identities DROP CONSTRAINT IF EXISTS unique_provider_subject;
-- The old UI schema allowed more than one identity/provider/user. Retain historical rows.
-- New explicit links are serialized on the user and reject a second identity/provider.
ALTER TABLE oauth_identities DROP CONSTRAINT IF EXISTS oauth_identities_user_id_provider_key;
CREATE UNIQUE INDEX IF NOT EXISTS oauth_identity_legacy_id_idx ON oauth_identities(id);
CREATE INDEX IF NOT EXISTS oauth_identity_user_idx ON oauth_identities(user_id);

CREATE TABLE IF NOT EXISTS user_roles (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role varchar(16) NOT NULL CHECK (role IN ('USER','CREATOR','MODERATOR','ADMIN')),
    PRIMARY KEY (user_id,role)
);
INSERT INTO user_roles(user_id,role) SELECT id,'USER' FROM users ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS auth_tokens (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose varchar(24) NOT NULL CHECK (purpose IN ('VERIFY_EMAIL','RESET_PASSWORD')),
    token_hash char(64) NOT NULL UNIQUE,
    expires_at timestamptz NOT NULL,
    used_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS auth_tokens_user_idx ON auth_tokens(user_id);
CREATE INDEX IF NOT EXISTS auth_tokens_expiry_idx ON auth_tokens(expires_at);
CREATE TABLE IF NOT EXISTS auth_mail_jobs (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose varchar(24) NOT NULL CHECK (purpose IN ('VERIFY_EMAIL','RESET_PASSWORD')),
    locale varchar(2) NOT NULL CHECK (locale IN ('vi','en')),
    attempts integer NOT NULL DEFAULT 0,
    available_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS auth_mail_jobs_ready_idx ON auth_mail_jobs(available_at);
CREATE INDEX IF NOT EXISTS auth_mail_jobs_user_idx ON auth_mail_jobs(user_id);

-- Principal classes/cookie policy changed. Re-authenticate; do not deserialize old sessions.
DELETE FROM spring_session;
