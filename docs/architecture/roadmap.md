# EPIS Delivery Roadmap

## Phase 1 — Architecture and technical design

- [x] Establish repository baseline and architecture documentation.
- [x] Record modular monolith and workspace boundaries.
- [ ] Complete domain model and module contracts.
- [ ] Design local and central database schemas and migrations.
- [ ] Complete threat model and security architecture.
- [ ] Specify offline synchronization and conflict-resolution model.
- [ ] Document deployment, backup, and disaster recovery decisions.

## Phase 2 — Project initialization

- [x] Create pnpm workspace root and shared TypeScript baseline.
- [ ] Initialize Electron + React desktop package.
- [ ] Initialize NestJS server package.
- [ ] Add shared packages and package-level scripts.
- [ ] Build hardened application shell and navigation.
- [ ] Add CI checks and development documentation.

## Phase 3 — Database and security foundations

- [ ] Validate SQLCipher driver compatibility across target operating systems.
- [ ] Implement local and central database schemas and versioned migrations.
- [ ] Implement secure key/configuration handling.
- [ ] Implement authentication, authorization, and audit foundations.

## Subsequent phases

Deliver domain modules incrementally, then controlled synchronization, reporting, localization, approved integration framework, backup/recovery, comprehensive testing, and cross-platform release engineering.

## Acceptance rule

A phase is not complete until relevant type checks, tests, builds, security review, and documentation updates have passed. Any unverified or blocked item remains explicitly open.
