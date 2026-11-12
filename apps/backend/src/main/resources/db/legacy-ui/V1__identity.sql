CREATE TABLE users (
    id UUID PRIMARY KEY,
    handle VARCHAR(32) NOT NULL UNIQUE,
    display_name VARCHAR(60) NOT NULL,
    bio VARCHAR(500) NOT NULL DEFAULT '',
    preferred_locale VARCHAR(2) NOT NULL DEFAULT 'vi',
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    lock_version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT valid_locale CHECK (preferred_locale IN ('vi', 'en')),
    CONSTRAINT valid_status CHECK (status IN ('ACTIVE', 'SUSPENDED')),
    CONSTRAINT lowercase_handle CHECK (handle = LOWER(handle))
);

CREATE TABLE oauth_identities (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id),
    provider VARCHAR(16) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    verified_email VARCHAR(254),
    connected_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT unique_provider_subject UNIQUE (provider, subject),
    CONSTRAINT valid_provider CHECK (provider IN ('google', 'github'))
);
CREATE INDEX oauth_identity_user_idx ON oauth_identities(user_id);
