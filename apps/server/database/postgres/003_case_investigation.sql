-- EPIS case and investigation workspace schema.
-- PostgreSQL only. Synthetic/test data until institutional approval.
-- Runtime requests must set epis.organization_id transaction-locally after
-- authentication; never accept tenant scope from client payloads.
BEGIN;

CREATE TABLE case_record (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES organization(id),
  case_reference text NOT NULL,
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  classification text NOT NULL DEFAULT 'restricted'
    CHECK (classification IN ('internal', 'confidential', 'restricted', 'secret')),
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'under_review', 'closed', 'archived')),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, id),
  UNIQUE (organization_id, case_reference),
  FOREIGN KEY (organization_id, created_by)
    REFERENCES app_user (organization_id, id),
  CHECK (length(trim(case_reference)) BETWEEN 2 AND 80),
  CHECK (length(trim(title)) BETWEEN 3 AND 200),
  CHECK (length(summary) <= 10000)
);

CREATE TABLE investigation (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES organization(id),
  case_id uuid NOT NULL,
  title text NOT NULL,
  objective text NOT NULL DEFAULT '',
  lead_user_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'paused', 'completed', 'cancelled')),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, id),
  FOREIGN KEY (organization_id, case_id)
    REFERENCES case_record (organization_id, id),
  FOREIGN KEY (organization_id, lead_user_id)
    REFERENCES app_user (organization_id, id),
  FOREIGN KEY (organization_id, created_by)
    REFERENCES app_user (organization_id, id),
  CHECK (length(trim(title)) BETWEEN 3 AND 200),
  CHECK (length(objective) <= 10000)
);

CREATE TABLE investigation_task (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL,
  investigation_id uuid NOT NULL,
  title text NOT NULL,
  assigned_user_id uuid,
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'in_progress', 'complete', 'cancelled')),
  due_at timestamptz,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (organization_id, investigation_id)
    REFERENCES investigation (organization_id, id),
  FOREIGN KEY (organization_id, assigned_user_id)
    REFERENCES app_user (organization_id, id),
  FOREIGN KEY (organization_id, created_by)
    REFERENCES app_user (organization_id, id),
  CHECK (length(trim(title)) BETWEEN 3 AND 200)
);

CREATE TABLE investigation_activity (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL,
  investigation_id uuid NOT NULL,
  actor_user_id uuid NOT NULL,
  activity_type text NOT NULL
    CHECK (activity_type IN ('note', 'status_changed', 'task_created', 'task_updated')),
  body text NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (organization_id, investigation_id)
    REFERENCES investigation (organization_id, id),
  FOREIGN KEY (organization_id, actor_user_id)
    REFERENCES app_user (organization_id, id),
  CHECK (length(trim(body)) BETWEEN 1 AND 10000)
);

CREATE INDEX case_record_status_idx
  ON case_record (organization_id, status, updated_at DESC);
CREATE INDEX investigation_case_idx
  ON investigation (organization_id, case_id, status);
CREATE INDEX investigation_task_assignee_idx
  ON investigation_task (organization_id, assigned_user_id, status);
CREATE INDEX investigation_activity_timeline_idx
  ON investigation_activity (organization_id, investigation_id, occurred_at DESC);

-- Apply organization isolation to every operational table.
ALTER TABLE case_record ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_record FORCE ROW LEVEL SECURITY;
CREATE POLICY case_record_isolation ON case_record
  USING (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid)
  WITH CHECK (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid);

ALTER TABLE investigation ENABLE ROW LEVEL SECURITY;
ALTER TABLE investigation FORCE ROW LEVEL SECURITY;
CREATE POLICY investigation_isolation ON investigation
  USING (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid)
  WITH CHECK (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid);

ALTER TABLE investigation_task ENABLE ROW LEVEL SECURITY;
ALTER TABLE investigation_task FORCE ROW LEVEL SECURITY;
CREATE POLICY investigation_task_isolation ON investigation_task
  USING (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid)
  WITH CHECK (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid);

ALTER TABLE investigation_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE investigation_activity FORCE ROW LEVEL SECURITY;
CREATE POLICY investigation_activity_isolation ON investigation_activity
  USING (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid)
  WITH CHECK (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid);

CREATE FUNCTION reject_investigation_activity_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'investigation_activity is append-only; % is prohibited', TG_OP;
END;
$$;

CREATE TRIGGER investigation_activity_no_update_or_delete
BEFORE UPDATE OR DELETE ON investigation_activity
FOR EACH ROW EXECUTE FUNCTION reject_investigation_activity_mutation();

COMMIT;
