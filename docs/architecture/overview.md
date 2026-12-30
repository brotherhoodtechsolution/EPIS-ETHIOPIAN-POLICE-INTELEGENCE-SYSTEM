# EPIS Architecture Baseline

## Status

Initial architecture baseline derived from the EPIS master development specification. This document is a design baseline, not evidence that the architecture has been implemented or security-certified.

## Architecture style

Use a modular monolith for the central application, with a separately deployable NestJS API and a desktop client. Maintain explicit module boundaries and shared packages. Avoid premature microservices.

## Logical components

1. Electron main process and hardened preload boundary.
2. React renderer with no direct filesystem, database, or unrestricted OS access.
3. Validated IPC and privileged application services.
4. Local encrypted database and controlled evidence storage.
5. Offline-first synchronization queue with authorization, idempotency, versioning, and conflict review.
6. NestJS REST API with OpenAPI documentation and backend-enforced authorization.
7. Central PostgreSQL database with constraints, transactions, and appropriate indexes.
8. Identity/access management, audit service, backup/recovery, and monitoring.

## Proposed workspace boundaries

- `apps/desktop`: Electron main, preload, and React renderer.
- `apps/server`: NestJS modules and API.
- `packages/shared-types`: stable cross-package types.
- `packages/api-contracts`: request/response contracts.
- `packages/validation`: shared Zod schemas.
- `packages/domain`: domain rules and value objects.
- `packages/security`: security primitives and policy interfaces.
- `packages/localization`: English/Amharic resources.
- `packages/calendar`: Ethiopian/Gregorian calendar conversion.
- `packages/report-engine`: report composition and export interfaces.
- `packages/configuration`: validated configuration.

## Module boundaries

The application domain includes dashboard, cases, investigations, persons and witnesses, evidence, digital forensics, crime scenes, investigation timeline, analytics, reports, users, organizations, audit/security, Fayda integration framework, backup/recovery, and settings.

Each module must own its domain model, business rules, persistence boundary, validation, application services, authorization policies, audit requirements, UI components, and tests where applicable.

## Security boundaries

- Renderer code must not access the database or filesystem directly.
- IPC messages must be schema-validated and authorized.
- Authorization is enforced in backend/application services, never only by hiding UI controls.
- Restrict external navigation and external content.
- Keep secrets out of source control and renderer bundles.
- Treat sensitive fields and precise location data as separately permissioned resources.
- Do not silently overwrite historical records, evidence, or synchronization conflicts.

## Decisions requiring validation before implementation

- Confirm supported Node.js, Electron, native module, and package versions.
- Prove SQLCipher compatibility with the chosen SQLite driver on Windows, Linux, and macOS.
- Select and review key-management approach for each deployment environment.
- Define institutional identity integration only after approved specifications are available.
- Define offline conflict policy and audit tamper-evidence model.
- Establish retention, legal hold, backup, RPO, and RTO policies with institutional owners.
