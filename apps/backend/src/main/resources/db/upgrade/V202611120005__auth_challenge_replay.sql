-- 202611120004 is reserved by the pending Google Drive PR; deploy both in version order.
CREATE TABLE auth_challenge_uses (
    token_hash varchar(64) PRIMARY KEY,
    expires_at timestamptz NOT NULL
);
CREATE INDEX auth_challenge_uses_expiry_idx ON auth_challenge_uses (expires_at);
