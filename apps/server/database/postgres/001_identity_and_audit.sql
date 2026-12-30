-- EPIS initial identity and audit schema.
-- PostgreSQL only. Development/design baseline; do not apply to production
-- until the security, legal, retention, and deployment gates are approved.
BEGIN;

CREATE TABLE organization (
  id uuid PRIMARY KEY,
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'suspended', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (length(trim(code)) > 0),
  CHECK (length(trim(name)) > 0)
);

CREATE TABLE app_user (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES organization(id),
  username text NOT NULL,
  password_hash text NOT NULL,
  display_name text NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'locked', 'disabled')),
  failed_login_count integer NOT NULL DEFAULT 0
    CHECK (failed_login_count >= 0),
  locked_until timestamptz,
  password_changed_at timestamptz,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, username),
  UNIQUE (organization_id, id),
  CHECK (length(trim(username)) > 0),
  CHECK (length(trim(display_name)) > 0),
  CHECK (length(password_hash) >= 20)
);

CREATE TABLE permission (
  id uuid PRIMARY KEY,
  code text NOT NULL UNIQUE,
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (code ~ '^[a-z][a-z0-9_.:-]{2,127}$')
);

CREATE TABLE role (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES organization(id),
  code text NOT NULL,
  name text NOT NULL,
  description text,
  is_system_managed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, code),
  UNIQUE (organization_id, id),
  CHECK (length(trim(code)) > 0),
  CHECK (length(trim(name)) > 0)
);

CREATE TABLE user_role (
  organization_id uuid NOT NULL,
  user_id uuid NOT NULL,
  role_id uuid NOT NULL,
  assigned_by uuid NOT NULL,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz,
  revoked_at timestamptz,
  revoked_by uuid,
  PRIMARY KEY (organization_id, user_id, role_id),
  FOREIGN KEY (organization_id, user_id)
    REFERENCES app_user (organization_id, id),
  FOREIGN KEY (organization_id, role_id)
    REFERENCES role (organization_id, id),
  FOREIGN KEY (organization_id, assigned_by)
    REFERENCES app_user (organization_id, id),
  FOREIGN KEY (organization_id, revoked_by)
    REFERENCES app_user (organization_id, id),
  CHECK (valid_until IS NULL OR valid_until > valid_from),
  CHECK ((revoked_at IS NULL) = (revoked_by IS NULL))
);

CREATE TABLE role_permission (
  organization_id uuid NOT NULL,
  role_id uuid NOT NULL,
  permission_id uuid NOT NULL REFERENCES permission(id),
  granted_by uuid NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (organization_id, role_id, permission_id),
  FOREIGN KEY (organization_id, role_id)
    REFERENCES role (organization_id, id),
  FOREIGN KEY (organization_id, granted_by)
    REFERENCES app_user (organization_id, id)
);

-- Hash-linked security/admin metadata. The application must serialize event
-- appends per organization and calculate hashes from canonical event bytes.
CREATE TABLE audit_event (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES organization(id),
  sequence_no bigint NOT NULL CHECK (sequence_no > 0),
  occurred_at timestamptz NOT NULL,
  actor_user_id uuid,
  event_type text NOT NULL,
  outcome text NOT NULL CHECK (outcome IN ('success', 'denied', 'failure')),
  target_type text,
  target_id text,
  correlation_id uuid,
  canonicalization_version smallint NOT NULL CHECK (canonicalization_version > 0),
  hash_algorithm text NOT NULL CHECK (hash_algorithm IN ('SHA-256')),
  previous_event_hash char(64),
  event_hash char(64) NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, sequence_no),
  UNIQUE (organization_id, event_hash),
  FOREIGN KEY (organization_id, actor_user_id)
    REFERENCES app_user (organization_id, id),
  CHECK (event_type ~ '^[a-z][a-z0-9_.:-]{2,127}$'),
  CHECK (event_hash ~ '^[0-9a-f]{64}$'),
  CHECK (previous_event_hash IS NULL OR previous_event_hash ~ '^[0-9a-f]{64}$'),
  CHECK ((sequence_no = 1 AND previous_event_hash IS NULL)
      OR (sequence_no > 1 AND previous_event_hash IS NOT NULL))
);

CREATE INDEX app_user_status_idx
  ON app_user (organization_id, status);
CREATE INDEX user_role_effective_idx
  ON user_role (organization_id, user_id, valid_from, valid_until)
  WHERE revoked_at IS NULL;
CREATE INDEX role_permission_role_idx
  ON role_permission (organization_id, role_id);
CREATE INDEX audit_event_actor_time_idx
  ON audit_event (organization_id, actor_user_id, occurred_at DESC);
CREATE INDEX audit_event_type_time_idx
  ON audit_event (organization_id, event_type, occurred_at DESC);

-- Reject ordinary UPDATE/DELETE attempts. Database owners/superusers can
-- still bypass triggers; production requires separate immutable export.
CREATE FUNCTION reject_audit_event_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'audit_event is append-only; % is prohibited', TG_OP;
END;
$$;

CREATE TRIGGER audit_event_no_update_or_delete
BEFORE UPDATE OR DELETE ON audit_event
FOR EACH ROW EXECUTE FUNCTION reject_audit_event_mutation();

COMMIT;
