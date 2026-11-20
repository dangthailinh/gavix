CREATE TABLE desktop_login_grants (
    code_hash char(64) PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    auth_version bigint NOT NULL,
    challenge varchar(43) NOT NULL,
    state varchar(43) NOT NULL,
    expires_at timestamptz NOT NULL
);
CREATE INDEX desktop_login_grants_expiry ON desktop_login_grants(expires_at);
