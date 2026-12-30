export type Identifier = string & { readonly __brand: "Identifier" };

export type RecordClassification =
  | "unverified"
  | "verified"
  | "hypothesis"
  | "statistical-correlation";

export interface ApiHealth {
  status: "ok";
  service: string;
  environment: string;
  dataMode: "synthetic-development-only";
}

export interface AuditEventDraft {
  action: string;
  resourceType: string;
  resourceId: Identifier;
  occurredAt: string;
  reason: string;
}

// Contracts intentionally exclude operational personal data until approved
// access-control, encryption, audit, retention, and data-governance layers exist.
