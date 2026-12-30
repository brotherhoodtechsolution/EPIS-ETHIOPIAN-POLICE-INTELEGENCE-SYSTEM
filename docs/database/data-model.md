# Initial data model

**Status:** design baseline; not approved for production use.

This first database slice defines only institutional tenancy, user accounts, role-based authorization, and append-only audit metadata. It intentionally does not define operational case, person, intelligence, biometric, evidence-content, or investigative datasets. Those require separate legal, records-management, privacy, retention, and operational approvals.

## Design goals

- PostgreSQL is the central relational store. A local SQLite/SQLCipher store is a separate deployment concern; PostgreSQL-specific migrations must not be reused as SQLite migrations.
- Every identity and authorization relationship is scoped to an organization.
- Authorization is deny-by-default and enforced by the server on every request. Hiding a desktop control is not authorization.
- Passwords are represented only by a modern password-hash string produced by an approved password-hashing library. Plaintext passwords and reversible password encryption are prohibited.
- MFA recovery material and secrets must be encrypted with managed keys outside this schema; never store plaintext secrets.
- Audit records are append-only, attributable, timestamped, and hash-linked. Hashes provide tamper evidence, not proof against a privileged database administrator; export/replication to independently controlled immutable storage is required for stronger assurance.
- Use synthetic identities and test fixtures only in development.

## Core entities

| Entity | Purpose |
| --- | --- |
| organization | Institutional security and data-isolation boundary |
| app_user | Login identity within one organization |
| role | Named authorization grouping scoped to one organization |
| permission | Stable machine-readable capability identifier |
| user_role | Time-bounded role assignment |
| role_permission | Permission membership for a role |
| audit_event | Append-only security and administrative event metadata |

## PostgreSQL tenant isolation

The follow-up migration enables row-level security (RLS) on organization-scoped tables. The API must set `epis.organization_id` with `SET LOCAL` inside each database transaction, only after deriving the organization from the authenticated server-side identity. The connection-pool integration must guarantee that this setting cannot leak between transactions. Runtime database roles must not own protected tables and must not have `BYPASSRLS`; migrations should run under a separate owner role. RLS is defense in depth, not a replacement for service-layer authorization or security tests.

## Authorization rules

1. A user is active only when `app_user.status = 'active'`.
2. Role assignments must be active and within their optional validity window.
3. A role grants only explicitly assigned permissions.
4. The API must resolve the authenticated user, organization, status, and effective permissions server-side. Never trust client-supplied organization IDs or role claims without validation.
5. Administrative role changes, account disablement, authentication events, denied authorization checks, and audit-integrity failures should be audited.
6. No default superuser role or wildcard permission is seeded by this migration. Provision initial administrators through a separately reviewed, audited bootstrap procedure.

## Audit event requirements

The application must calculate the event hash from a documented canonical serialization of the immutable event fields plus the previous event hash. Hash algorithm and canonicalization version must be recorded. Event creation and business action should share a transaction where feasible. Sequence allocation and hash chaining must be serialized per organization (for example, with a transaction-scoped advisory lock or a locked organization sequence row) to prevent forks under concurrent writes.

Do not place passwords, tokens, MFA secrets, full sensitive record contents, or unnecessary personal data in audit payloads. Prefer opaque record identifiers and controlled event metadata.

## Deployment gates

Before operational use, complete threat modelling, independent security review, key-management design, backup/restore testing, retention and legal-hold policy, access recertification, incident response procedures, and institutional authorization. A migration existing in source control is not evidence that these controls are deployed.


## Case and investigation workspace (migration 003)

Migration `003_case_investigation.sql` adds organization-scoped records for:
- `case_record`: a case reference, title, summary, classification, lifecycle status, and creator.
- `investigation`: a case-linked investigation with an objective, lead user, and lifecycle status.
- `investigation_task`: assigned work items with a constrained status and optional due date.
- `investigation_activity`: attributable notes and activity events.

All four tables enforce organization isolation with PostgreSQL row-level security. Composite foreign keys prevent a case, investigation, task, or user relationship from crossing organization boundaries. The activity table rejects ordinary UPDATE and DELETE operations; it is append-only at the database trigger level. This is not a replacement for the separate hash-linked `audit_event` stream.

The schema deliberately stores operational workflow metadata, not person profiles, biometric identifiers, intelligence assessments, or evidence content. It does not implement authentication, permission checks, encryption-at-rest configuration, retention, or the API transaction wrapper that sets `epis.organization_id`. Those controls must be implemented and tested before the tables are used by an application. No migration has been run against a live database as part of this source change.
