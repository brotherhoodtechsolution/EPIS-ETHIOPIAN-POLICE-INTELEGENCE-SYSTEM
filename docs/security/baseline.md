# EPIS Security Baseline

## Scope and status

This baseline translates the master specification into engineering controls. It is not a security certification, legal opinion, or production authorization.

## Identity and access

- Apply least privilege and deny-by-default authorization.
- Support role, organization, department, case, and resource-level policy checks.
- Enforce policy in trusted backend/application services.
- Require MFA for privileged and institutional accounts according to approved policy.
- Implement secure password hashing, rate limits, lockout protections, session expiry, revocation, and account recovery.
- Log privileged actions and permission changes.

## Data protection

- Encrypt local databases and approved backups at rest.
- Use authenticated TLS for approved network communication.
- Keep encryption keys and secrets outside source control and renderer processes.
- Minimize personal data collection and enforce approved retention and legal-hold rules.
- Separate allegations, unverified information, verified facts, and judicial findings.

## Audit and evidence

- Audit authentication, sensitive reads, modifications, permission changes, evidence access/transfers, report generation, administration, and synchronization.
- Make audit records tamper-evident and independently reviewable.
- Preserve original evidence; conduct examination on controlled working copies.
- Record SHA-256 integrity values and every custody event with actor, time, action, and authorization.
- Never silently overwrite evidence or historical events; corrections create traceable amendments.

## Electron hardening

- Enable context isolation.
- Disable Node integration in the renderer.
- Enable sandboxing where compatible.
- Expose only minimal, validated preload APIs.
- Validate all IPC inputs and authorize privileged operations.
- Restrict navigation, external content, and filesystem access.

## Restricted integrations and analytics

- Use synthetic data during development.
- Fayda integration must use official documentation and authorized APIs only; keep production integration disabled until written authorization and technical approval.
- Do not scrape Fayda, copy national identity databases, or independently store national biometric templates.
- Face analysis is limited to authorized forensic face-location detection, bounding boxes, counts, timestamps, frame extraction, manual examination, and privacy-preserving blurring.
- Do not implement unrestricted facial identification, mass biometric surveillance, identity inference from facial similarity, automated guilt assessments, predictive arrest scores, or automated suspect rankings.
- Label analytical relationships as verified, unverified, hypothesis, or statistical correlation; show source and date and permit human review.

## Verification gates

Before a phase is accepted, record results for type checking, relevant automated tests, build, security review, documentation, and known limitations. Never report a test or control as passed unless it was actually executed and verified.
