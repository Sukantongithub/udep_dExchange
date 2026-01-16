# Universal Data Exchange Platform — Plan

## Objective

- Build a privacy-first, compliant universal data exchange (UDEP) for governed sharing of anonymized/aggregated/synthetic data between providers and consumers.
- Deliver API-first control plane (policies, catalog, billing, audits) with encrypted data storage and clean-room style access paths.
- Achieve revenue via subscriptions, usage-based metering (storage/egress/compute/API), and enterprise/VPC contracts.

## Problem & Differentiation

- Problem: Organizations cannot easily share data due to privacy, compliance, and trust gaps; existing EDI/marketplaces lack fine-grained policy, audit, and developer ergonomics.
- Differentiation: Privacy-by-design (masking/tokenization/differential privacy), policy-as-code, strong auditability, data residency controls, clean-room queries with k-anonymity and output caps, developer-first SDKs/CLI/Terraform provider, and compliance evidence packs.

## Core Use Cases

- Multi-tenant governed data sharing between enterprises/partners.
- Clean-room analytics: scoped joins on masked/tokenized columns with result-size thresholds.
- Data monetization/licensing with per-API/per-GB/per-query billing and entitlement-aware access.
- Consent/purpose-limited access for regulated datasets; automated DSR (access/delete) workflows.

## Architecture (MVP reference)

- Frontend: Vite + React (JavaScript) SPA on Vercel (UI only; no sensitive data at rest).
- API layer: Stateless Node.js + Express.js services on Render (or any container host) behind an API gateway (authN/Z, rate limit, request signing).
- Authn/Authz: Supabase Auth (JWT) + RBAC/ABAC; policy-as-code engine (OPA/Cedar) enforced in APIs.
- Metadata: Postgres (Supabase) for tenants, users, datasets, schemas, policies, pricing, usage, billing state.
- Data plane (MVP): Object storage (Cloudflare R2 - S3-compatible, free tier with no egress fees) per-tenant/per-region buckets; parquet/CSV/JSON ingestion. Optional DuckDB/Trino for federated query; clean-room views.
- Observability: Audit log stream to time-series/OLAP (ClickHouse/PG table), OpenTelemetry traces/metrics; export to SIEM.
- Billing/Metering: Stripe + OpenMeter (or homegrown) for usage events (storage, egress, API calls, compute minutes).
- CI/CD: GitHub Actions for tests, lint, infra deployments.

## Data Security & Privacy Controls

- Encryption: TLS in transit; AES-256 at rest; envelope encryption with per-tenant keys (KMS/HSM or self-managed); key rotation schedule.
- Optional client-side encryption and deterministic/tokenized columns for joins.
- Data zoning: raw (immutable/quarantine), validated (schema + quality checks), served (masked/policy-filtered).
- Access control: RBAC + ABAC + purpose/time-bound grants; row/column masking; signed URLs for object fetch; short-lived tokens.
- Clean-room safeguards: query allowlist/UDF allowlist, k-anonymity and min-row thresholds, result-size caps, differential privacy noise where enabled.
- Auditing: Immutable append-only audit log; per-tenant trails; exportable evidence packs for SOC 2/GDPR.
- Residency: Region-tagged buckets; prevent cross-region moves without policy; data processor/sub-processor registry.

## Compliance Posture (initial focus)

- GDPR/CCPA/DPDP-ready: consent/legal-basis registry, DSR automation, purpose limitation, retention policies.
- SOC 2 path: asset inventory, change management, access reviews, incident/breach runbook, backups/DR tested.
- PCI/PHI avoidance for MVP (no PAN/PHI in shared plane); consider separate scoped perimeter if later needed.

## Tech Stack (proposed MVP)

- Frontend: Vite + React (JavaScript) + Tailwind CSS for styling; Vercel deploy.
- Backend: Node.js + Express.js (JavaScript); running on Render containers.
- Auth: Supabase Auth; JWT with RLS for metadata; optional SSO via OAuth/SAML later.
- Policy engine: OPA or Cedar library evaluated in backend.
- Metadata DB: Postgres (Supabase).
- Storage: Cloudflare R2 (S3-compatible API, free tier 10GB + 1M ops/month, zero egress fees); MinIO for local dev; signed URLs; server-side + envelope encryption.
- Query: DuckDB for local/embedded; Trino/Presto for federated; optional warehouse (BigQuery/Redshift/Snowflake) in later phase.
- Messaging/ingest: Webhooks; basic Kafka/NATS optional for streams; Airbyte/Faros/DIY connectors for batch.
- Metrics/Audit: Postgres/ClickHouse for events; OpenTelemetry collectors.
- Billing: Stripe + OpenMeter (usage metering) + plan enforcement in API gateway.
- IaC/CI: GitHub Actions; Terraform for cloud infra (later), minimal env vars for MVP.

## Implementation Plan (phased)

- Phase 1 (Foundation, weeks 1–2): Repo setup, CI, environment configs; Supabase project; basic RBAC; dataset metadata schemas; file upload via signed URLs to MinIO/S3; audit log table; minimal Vite + React console for dataset CRUD.
- Phase 2 (Privacy & Policies, weeks 3–5): Masking/tokenization library; schema validation + PII tagging; policy-as-code enforcement in APIs; row/column masking; purpose/time-bound tokens; audit log exports; basic usage metering events.
- Phase 3 (Access & Billing, weeks 6–8): API keys and client SDK (TS/Python/Go); rate limiting; Stripe billing plans; usage aggregation; alerts for quotas; download/query metering.
- Phase 4 (Clean Room & Analytics, weeks 9–12): Federated queries (DuckDB/Trino) over object storage; k-anonymity/result-size guards; differential privacy flag; result signing; query audit trails.
- Phase 5 (Compliance & Ops, weeks 12–16): DSR workflows (access/delete); retention/TTL jobs; backups/restore drill; incident playbooks; SOC 2 control mappings; SIEM export.
- Phase 6 (AI & Intelligence, weeks 17–24): Intelligent dataset recommendations using embeddings; automated data quality scoring; anomaly detection in access patterns; predictive billing; natural language search over schemas; optional ML-powered masking and synthetic data generation.

## High-Level Data Model (metadata, indicative)

- tenants(id, name, region, plan, status)
- users(id, tenant_id, role, email, sso_identity, status)
- datasets(id, tenant_id, name, description, schema, tags, pricing_model, storage_location, residency, status)
- dataset_versions(id, dataset_id, version, checksum, created_at)
- policies(id, dataset_id, type, definition, ttl, purpose, created_by)
- access_tokens(id, dataset_id, tenant_id, purpose, expires_at, scopes, key_ref)
- usage_events(id, tenant_id, dataset_id, event_type, amount, ts, request_id)
- invoices/billing_accounts (external via Stripe, reference IDs)
- audit_logs(id, tenant_id, actor, action, resource, ts, ip, outcome, details)

## Environments

- Local/dev: MinIO + DuckDB + Supabase project; Render/Vercel dev envs; feature flags for DP/clean-room guards.
- Staging: Same topology as prod; seeded test data; stricter policies; synthetic data only.
- Prod: Region-aware buckets; per-tenant keys; private networking; secrets in managed vault.

## Cost Notes (MVP, ₹0-friendly)

- GitHub: free.
- Vercel: free tier for console.
- Render: free tier for small APIs/workers.
- Supabase: free tier for auth/metadata.
- MinIO: self-hosted/local for data plane; upgrade to S3 when scaling.
- Stripe/OpenMeter: pay-as-you-go when revenue starts.

## Risks & Mitigations

- Legal/compliance drift → maintain DPIA/ROPA, update policies, enforce residency and minimization.
- Data leaks → envelope encryption, strict IAM, audit trails, query guards, private networking, no raw PII ingestion.
- Multi-tenant noise/isolation → per-tenant keys, resource quotas, row-level security, optional dedicated VPC for enterprise.
- Performance at scale → move compute to Trino/warehouse; shard metadata DB; introduce message queues.

## KPIs (early)

- Time-to-onboard provider (days/hours)
- % datasets with complete metadata and policies
- Query success vs blocked (policy) ratio
- MTTR for incidents; backup restore RPO/RTO
- Revenue: MRR; gross margin; usage/GB and API calls

## Next Actions (suggested)

- Confirm target domain for first datasets (e.g., education/health stats) and residency requirements.
- Stand up dev env: Supabase project, MinIO local, Render service skeleton, Vercel console scaffold.
- Implement metadata schema and signed URL upload flow; add audit logging and basic RBAC.
- Define policy-as-code format (OPA/Cedar) and integrate in API gateway.
- Add usage metering events and wire Stripe test keys for billing experiments.
