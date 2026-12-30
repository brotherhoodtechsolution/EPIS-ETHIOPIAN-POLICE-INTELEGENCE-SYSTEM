# Initial threat model

**Status:** baseline for design review, not a completed security assessment.

## Assets

- User identities and authentication material
- Organization boundaries and authorization assignments
- Audit-event integrity and availability
- Future operational records and evidence metadata
- Encryption keys, backup material, and synchronization credentials
- Desktop application binaries, update channel, and local database files

## Trust boundaries

1. Electron renderer to preload/main process
2. Desktop client to loopback or remote API
3. API to PostgreSQL
4. Central service to offline/local encrypted storage
5. Application services to key-management and backup systems
6. Audit pipeline to independently controlled archival storage

Treat renderer input, imported files, network responses, and all client-supplied identifiers as untrusted.

## Primary threats and baseline controls

| Threat | Required controls |
| --- | --- |
| Account compromise | Strong password hashing, MFA, rate limits, lockout safeguards, session expiry and revocation |
| Privilege escalation | Server-side RBAC, deny-by-default checks, separation of duties, audited role changes |
| Cross-organization access | Organization-scoped keys and queries, composite foreign keys, authorization tests |
| Audit alteration | Append-only permissions/triggers, hash chaining, independent immutable export, integrity verification |
| Endpoint compromise | OS hardening, disk encryption, least privilege, signed updates, secure local secret storage |
| Data leakage in logs | Data minimization, structured redaction, restricted log access and retention |
| Offline device loss | SQLCipher or equivalent validated encryption, managed key lifecycle, remote revocation where feasible |
| Sync conflict or replay | Authenticated sync, idempotency keys, signed/versioned messages, conflict review and replay protection |
| Malicious or malformed imports | File type/size limits, malware scanning, isolated parsing, content hashing and provenance |
| Supply-chain compromise | Lockfile, dependency review, automated scanning, reproducible build goals and signed releases |
| Insider misuse | Least privilege, access recertification, dual control for sensitive administration, monitored audit review |

## Security invariants

- No operational personal data in development fixtures or screenshots.
- No automated suspect scoring, guilt inference, predictive arrest, or biometric identification in this baseline.
- No integration with Fayda or other identity registries without written institutional authorization and approved official interfaces.
- No secret, credential, or key is committed to source control.
- No client-side UI state is treated as an access-control boundary.
- Evidence workflows must preserve provenance, integrity hashes, custody events, and human review; this baseline does not yet implement those workflows.

## Open decisions before production

- Approved identity proofing, MFA factors, password policy, and account recovery
- Organization hierarchy and lawful data-sharing boundaries
- Data classification, retention schedules, legal holds, and deletion approval
- Key management/HSM requirements and rotation/recovery procedures
- Offline device enrollment, revocation, and synchronization conflict policy
- Independent audit archive, monitoring, incident response, and breach notification
- Hosting jurisdiction, data residency, procurement, and institutional approvals

A threat model is not a certification. Commission an independent review and validate controls through testing before handling real records.
