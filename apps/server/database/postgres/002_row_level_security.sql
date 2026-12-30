-- EPIS PostgreSQL row-level security baseline.
-- The API must set this value transaction-locally after authenticating and
-- authorizing the caller: SET LOCAL epis.organization_id = '<uuid>'.
-- Never accept the organization identifier from an untrusted client.
-- PostgreSQL only; validate connection-pool transaction handling before use.
BEGIN;

ALTER TABLE organization ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization FORCE ROW LEVEL SECURITY;
CREATE POLICY organization_isolation ON organization
  USING (id = NULLIF(current_setting('epis.organization_id', true), '')::uuid)
  WITH CHECK (id = NULLIF(current_setting('epis.organization_id', true), '')::uuid);

ALTER TABLE app_user ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_user FORCE ROW LEVEL SECURITY;
CREATE POLICY app_user_isolation ON app_user
  USING (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid)
  WITH CHECK (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid);

ALTER TABLE role ENABLE ROW LEVEL SECURITY;
ALTER TABLE role FORCE ROW LEVEL SECURITY;
CREATE POLICY role_isolation ON role
  USING (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid)
  WITH CHECK (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid);

ALTER TABLE user_role ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_role FORCE ROW LEVEL SECURITY;
CREATE POLICY user_role_isolation ON user_role
  USING (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid)
  WITH CHECK (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid);

ALTER TABLE role_permission ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permission FORCE ROW LEVEL SECURITY;
CREATE POLICY role_permission_isolation ON role_permission
  USING (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid)
  WITH CHECK (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid);

ALTER TABLE audit_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_event FORCE ROW LEVEL SECURITY;
CREATE POLICY audit_event_isolation ON audit_event
  USING (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid)
  WITH CHECK (organization_id = NULLIF(current_setting('epis.organization_id', true), '')::uuid);

-- The permission catalogue is intentionally global and contains no user data.
-- Runtime DB roles must not own these tables and must not have BYPASSRLS.
COMMIT;
