ALTER TABLE users ALTER COLUMN email TYPE VARCHAR(254);
ALTER TABLE users ALTER COLUMN user_fullname TYPE VARCHAR(255);

ALTER TABLE users_children ALTER COLUMN child_name TYPE VARCHAR(255);
ALTER TABLE users_children ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX idx_children_parent_created
    ON users_children (parent_id, created_at);
