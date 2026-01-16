# UDEP Architecture & Implementation Guide

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    CLIENT BROWSER                               │
└─────────────────────────────┬───────────────────────────────────┘
                              │ HTTPS
                    ┌─────────▼──────────┐
                    │  Vercel (Frontend) │
                    │ Vite + React + TWC │
                    └─────────┬──────────┘
                              │ /api/*
        ┌─────────────────────▼──────────────────────┐
        │   API Gateway (Express.js on Render)       │
        │  - Auth/Rate Limit/Request Signing         │
        └────┬────────────────────┬────────┬─────────┘
             │                    │        │
      ┌──────▼──────┐    ┌────────▼────┐  ┌▼────────────┐
      │  Supabase   │    │ Cloudflare  │  │ Stripe API  │
      │  (Metadata) │    │    R2       │  │ (Billing)   │
      └─────────────┘    │ (Storage)   │  └─────────────┘
                         └─────────────┘
```

## Data Flow

### 1. User Registration & Auth

```
User Input (Email/Pass)
      ↓
Frontend Form
      ↓
POST /auth/register
      ↓
Backend: Hash password + Insert to Supabase
      ↓
Return JWT token
      ↓
Store in localStorage
      ↓
Redirect to Dashboard
```

### 2. Dataset Upload

```
User selects file
      ↓
Frontend: Read file metadata
      ↓
POST /datasets (create metadata entry)
      ↓
Backend: Insert into Supabase
      ↓
Generate signed URL to MinIO
      ↓
Frontend: Upload file directly to MinIO
      ↓
Log usage event
      ↓
Update dashboard stats
```

### 3. Dataset Access (with Policies)

```
User requests dataset access
      ↓
POST /datasets/:id/access
      ↓
Backend: Check JWT token
      ↓
Evaluate policy-as-code (OPA/Cedar)
      ↓
If allowed: Generate masked/tokenized view
      ↓
If denied: Return 403
      ↓
Log audit event
      ↓
Return data (with masking applied)
      ↓
Log usage (metered for billing)
```

## Security Layers

### Layer 1: Transport Security

- TLS 1.2+ (HTTPS everywhere)
- Vercel auto-HTTPS
- Render auto-HTTPS

### Layer 2: Authentication

- JWT tokens (RS256 or HS256)
- Token expiry: 24h
- Refresh token rotation (future)

### Layer 3: Authorization

- RBAC + ABAC in middleware
- Policy-as-code evaluation
- Per-tenant isolation

### Layer 4: Data Encryption

- AES-256 at rest (MinIO)
- Optional per-tenant keys
- Envelope encryption ready

### Layer 5: Audit Logging

- Immutable logs in Supabase
- All API calls tracked
- Query-level lineage

## Deployment

### Frontend → Vercel

```
GitHub commit
      ↓
Vercel webhook triggered
      ↓
npm install + npm run build
      ↓
vite build → dist/
      ↓
Deploy to CDN
      ↓
Live at https://your-app.vercel.app
```

### Backend → Render

```
GitHub commit
      ↓
Render webhook triggered
      ↓
npm install
      ↓
npm start → node src/server.js
      ↓
PORT 3000 exposed
      ↓
Live at https://your-api.onrender.com
```

## Database Schema (Supabase PostgreSQL)

### Users Table

```sql
id: UUID (PK)
email: VARCHAR (UNIQUE)
password: VARCHAR (hashed)
name: VARCHAR
role: ENUM ('user', 'admin', 'provider')
status: ENUM ('active', 'suspended')
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

### Datasets Table

```sql
id: UUID (PK)
user_id: UUID (FK → users)
name: VARCHAR
description: TEXT
privacy_type: ENUM ('anonymized', 'aggregated', 'synthetic')
file_size: BIGINT
storage_location: VARCHAR (path in MinIO)
status: ENUM ('active', 'archived')
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

### Policies Table (for Phase 2)

```sql
id: UUID (PK)
dataset_id: UUID (FK → datasets)
type: ENUM ('masking', 'access_control', 'time_bound')
definition: JSONB (policy rules)
created_at: TIMESTAMP
```

### Usage Events Table

```sql
id: UUID (PK)
user_id: UUID (FK → users)
dataset_id: UUID (FK → datasets)
event_type: ENUM ('api_call', 'storage', 'egress', 'compute')
amount: NUMERIC
created_at: TIMESTAMP
```

## API Contract Examples

### Register

```bash
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure123",
  "name": "John Doe"
}

Response: 201 Created
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "User registered successfully"
}
```

### Login

```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure123"
}

Response: 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### Create Dataset

```bash
POST /datasets
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "name": "Healthcare Stats",
  "description": "Anonymized patient records",
  "privacy_type": "anonymized",
  "file_size": 262144000
}

Response: 201 Created
{
  "datasetId": "660e8400-e29b-41d4-a716-446655440000",
  "message": "Dataset created"
}
```

## Testing Strategy

### Backend Unit Tests

```javascript
// tests/auth.test.js
import request from "supertest";
import app from "../src/server";

describe("Authentication", () => {
  it("should register a user", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "test@test.com", password: "test123" });

    expect(res.status).toBe(201);
    expect(res.body.userId).toBeDefined();
  });
});
```

### Frontend Component Tests

```javascript
// src/components/__tests__/Navigation.test.jsx
import { render, screen } from "@testing-library/react";
import Navigation from "../Navigation";

describe("Navigation", () => {
  it("renders all nav items", () => {
    render(<Navigation />);
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });
});
```

## Performance Considerations

### Frontend

- Code splitting: React Router lazy loading
- Image optimization: Next-gen formats
- Caching: Service workers
- CDN: Vercel global edge network

### Backend

- Connection pooling: Supabase PostgreSQL
- Query optimization: Index on user_id, dataset_id
- Response caching: Redis (future)
- Rate limiting: 100 req/15min per IP

### Storage

- Compression: gzip on R2
- Partitioning: By tenant/date
- Lifecycle: Archive old datasets to standard storage

## Monitoring & Alerts

### Logging

- Backend: Winston → File + Console
- Frontend: Error boundaries + Sentry (future)

### Metrics

- API latency (p50, p95, p99)
- Error rate (4xx, 5xx)
- Database query time
- Storage usage per tenant

### Alerts

- Backend down: Render health checks
- High error rate: Slack webhook
- Storage quota exceeded: Email

## Security Checklist

- [ ] HTTPS enabled (Vercel + Render)
- [ ] JWT secrets rotated monthly
- [ ] Database backups tested
- [ ] CORS properly configured
- [ ] Rate limiting active
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection (React escaping)
- [ ] CSRF tokens (for POST forms)
- [ ] Audit logs immutable
- [ ] Secrets in environment variables
- [ ] Dependencies scanned for CVEs

## Next Steps

1. Initialize Supabase project + tables
2. Set up GitHub repo with secrets
3. Run locally: `npm run dev` (workspaces)
4. Deploy frontend to Vercel
5. Deploy backend to Render
6. Configure CI/CD webhooks
7. Run load tests
8. Implement Phase 2: Anonymization engine
