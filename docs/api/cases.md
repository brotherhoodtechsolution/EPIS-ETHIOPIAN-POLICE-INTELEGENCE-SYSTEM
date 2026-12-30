# Case intake API (development only)

The Case Board development API is registered under `/v1/api/cases`.

## Endpoints

- `GET /v1/api/cases` — list synthetic case records.
- `POST /v1/api/cases` — create a synthetic draft case.

Example request:

```json
{
  "title": "Demonstration intake",
  "category": "GENERAL REPORT",
  "summary": "Synthetic sample information for interface testing."
}
```

The API validates title (1–100 characters), category (1–60 characters), and summary (1–1000 characters). New records receive a generated EPIS identifier and `DRAFT` status.

## Storage and safety limitations

This is a process-memory development adapter. Three synthetic sample records are seeded at server startup; newly created records disappear when the server restarts. The API has no authentication, authorization, organization scoping, durable database persistence, or append-only audit trail. Do not expose it to a network or enter real police records, personal data, evidence details, or operational identifiers.

Before operational use, replace this adapter with an authenticated and authorized repository, organization-scoped access controls, validated workflow transitions, durable storage, and tamper-evident audit logging. This development API is not a production-ready case management service.
