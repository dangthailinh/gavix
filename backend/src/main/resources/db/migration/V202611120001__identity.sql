CREATE TABLE users (
    id uuid PRIMARY KEY,
    email varchar(254) NOT NULL,
    email_normalized varchar(254) NOT NULL UNIQUE,
    password_hash text,
    handle varchar(32) NOT NULL UNIQUE CHECK (handle ~ '^[a-z0-9_]{3,32}$'),
    display_name varchar(80) NOT NULL,
    bio varchar(1000) NOT NULL DEFAULT '',
    preferred_locale varchar(2) NOT NULL CHECK (preferred_locale IN ('vi', 'en')),
    status varchar(24) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'SUSPENDED', 'DELETION_PENDING', 'ANONYMIZED')),
    email_verified_at timestamptz,
    auth_version bigint NOT NULL DEFAULT 0,
    lock_version bigint NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE user_roles (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role varchar(16) NOT NULL CHECK (role IN ('USER', 'CREATOR', 'MODERATOR', 'ADMIN')),
    PRIMARY KEY (user_id, role)
);
CREATE TABLE auth_tokens (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose varchar(24) NOT NULL CHECK (purpose IN ('VERIFY_EMAIL', 'RESET_PASSWORD')),
    token_hash char(64) NOT NULL UNIQUE,
    expires_at timestamptz NOT NULL,
    used_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_tokens_user_idx ON auth_tokens(user_id);
CREATE INDEX auth_tokens_expiry_idx ON auth_tokens(expires_at);
CREATE TABLE oauth_identities (
    provider varchar(16) NOT NULL CHECK (provider IN ('google', 'github')),
    subject varchar(255) NOT NULL,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (provider, subject),
    UNIQUE (user_id, provider)
);
-- Jobs contain only IDs and locale. Raw bearer tokens never enter durable storage.
CREATE TABLE auth_mail_jobs (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose varchar(24) NOT NULL CHECK (purpose IN ('VERIFY_EMAIL', 'RESET_PASSWORD')),
    locale varchar(2) NOT NULL CHECK (locale IN ('vi', 'en')),
    attempts integer NOT NULL DEFAULT 0,
    available_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_mail_jobs_ready_idx ON auth_mail_jobs(available_at);
CREATE INDEX auth_mail_jobs_user_idx ON auth_mail_jobs(user_id);
