CREATE TABLE admin_role_audit (
    id uuid PRIMARY KEY,
    actor_id uuid REFERENCES users(id) ON DELETE SET NULL,
    target_id uuid REFERENCES users(id) ON DELETE SET NULL,
    actor_handle varchar(32) NOT NULL,
    target_handle varchar(32) NOT NULL,
    previous_roles text[] NOT NULL,
    new_roles text[] NOT NULL,
    reason varchar(500) NOT NULL CHECK (length(trim(reason)) BETWEEN 5 AND 500),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX admin_role_audit_created_idx ON admin_role_audit(created_at DESC, id DESC);
