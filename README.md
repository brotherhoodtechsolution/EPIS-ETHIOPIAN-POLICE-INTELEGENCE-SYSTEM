# Ethiopian Police Intelligence System (EPIS)

Enterprise desktop application foundation for authorized institutional use.

> **Development status:** Phase 1/2 foundation. This repository is not a production-ready system. All development and test data must be synthetic until the required institutional approvals and security assessments are completed.

## Project principles

- Security and privacy by design; least privilege and defense in depth.
- Human review and accountability for investigative and analytical conclusions.
- Evidence integrity, immutable history, and documented chain of custody.
- Offline-first operation with explicitly authorized, controlled synchronization.
- English and Amharic localization, including Ethiopian and Gregorian calendar support.
- No unauthorized government, Fayda, biometric, or third-party service access.

## Target architecture

- Desktop: Electron, React, TypeScript, Tailwind CSS.
- Backend: NestJS REST API, TypeScript, OpenAPI, HTTPS.
- Local data: SQLite with SQLCipher, subject to driver/platform compatibility validation.
- Central data: PostgreSQL.
- Workspace: pnpm monorepo.

See [Architecture](docs/architecture/overview.md), [Security baseline](docs/security/baseline.md), and [Development roadmap](docs/architecture/roadmap.md).

## Repository layout

```
apps/
  desktop/       Electron desktop client
  server/        NestJS central API
packages/        Shared contracts, domain, validation, localization
database/        Local and central database assets
docs/            Architecture, security, operations, and user documentation
tests/           Unit, integration, security, sync, and cross-platform tests
infrastructure/  Approved deployment and operational assets
scripts/         Development and maintenance scripts
```

## Getting started

Prerequisites: Node.js LTS compatible with the selected Electron/NestJS releases, Corepack, and pnpm.

The workspace is being initialized in controlled phases. Application packages and runnable scripts will be added only after dependency compatibility and security review.

## Governance

Production deployment requires institutional approval, applicable legal review, approved infrastructure, independent security assessment, and documented operational procedures. Fayda integration remains disabled until written authorization and official technical approval are obtained.
