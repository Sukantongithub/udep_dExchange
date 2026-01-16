# Deployment Checklist

## Pre-Launch Verification

### ✅ Local Development

- [ ] Backend runs on `http://localhost:3000`
- [ ] Frontend runs on `http://localhost:5173`
- [ ] API health check: `curl http://localhost:3000/health`
- [ ] All pages load without errors
- [ ] Navigation works correctly
- [ ] No console errors or warnings

### ✅ Environment Variables

- [ ] Backend `.env` has `SUPABASE_URL`, `SUPABASE_KEY`, `JWT_SECRET`
- [ ] Frontend `.env` has `VITE_API_URL`
- [ ] Never commit `.env` (only `.env.example`)
- [ ] Secrets stored in GitHub (not in code)

### ✅ Backend Setup

- [ ] Express server starts without errors
- [ ] CORS configured correctly
- [ ] Rate limiting active
- [ ] Winston logging configured
- [ ] Supabase client initialized

### ✅ Frontend Setup

- [ ] Vite dev server running
- [ ] Tailwind CSS styles loaded
- [ ] React Router working
- [ ] API client interceptors functional
- [ ] Zustand state management initialized

---

## Supabase Setup

### ✅ Create Project

- [ ] Sign up at [supabase.com](https://supabase.com)
- [ ] Create new project
- [ ] Note: `Project URL` and `Anon Key`
- [ ] Add to backend `.env`

### ✅ Create Tables

Run in Supabase SQL Editor:

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR UNIQUE NOT NULL,
  password VARCHAR NOT NULL,
  name VARCHAR,
  status VARCHAR DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Datasets table
CREATE TABLE datasets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR NOT NULL,
  description TEXT,
  privacy_type VARCHAR,
  file_size BIGINT DEFAULT 0,
  status VARCHAR DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Usage events table
CREATE TABLE usage_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  dataset_id UUID REFERENCES datasets(id) ON DELETE CASCADE,
  event_type VARCHAR,
  amount NUMERIC,
  created_at TIMESTAMP DEFAULT NOW()
);
```

- [ ] Tables created successfully
- [ ] Indexes created on `user_id`, `dataset_id`
- [ ] Row Level Security considered for future

---

## GitHub Setup

### ✅ Initialize Repository

```bash
git init
git add .
git commit -m "Initial commit: UDEP Phase 1 MVP"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/data-exchange.git
git push -u origin main
```

- [ ] Repository created on GitHub
- [ ] All files committed
- [ ] `.gitignore` working (no node_modules, .env)

### ✅ Add Secrets (Settings → Secrets)

- [ ] `VERCEL_TOKEN` — Get from Vercel account
- [ ] `VERCEL_PROJECT_ID` — From Vercel project
- [ ] `VERCEL_ORG_ID` — From Vercel org
- [ ] `RENDER_DEPLOY_HOOK` — From Render service
- [ ] `SUPABASE_URL` — From Supabase
- [ ] `SUPABASE_KEY` — From Supabase

### ✅ CI/CD Workflows

- [ ] `.github/workflows/ci.yml` runs on every PR
- [ ] Tests/lint passing
- [ ] `.github/workflows/deploy.yml` configured

---

## Vercel Deployment (Frontend)

### ✅ Connect Project

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Select GitHub repo
4. Choose `frontend` directory as root

### ✅ Configure

- [ ] Framework: Vite
- [ ] Build command: `npm run build`
- [ ] Output directory: `dist`
- [ ] Environment variables: None needed (frontend only)
- [ ] Deploy preview on PR enabled

### ✅ Deploy

- [ ] First deploy successful
- [ ] Site lives at: `https://your-app.vercel.app`
- [ ] Custom domain configured (optional)
- [ ] Auto-deployments on push to main enabled

---

## Render Deployment (Backend)

### ✅ Connect Project

1. Go to [render.com](https://render.com)
2. Click "New Web Service"
3. Select GitHub repo
4. Choose `backend` directory as root

### ✅ Configure

- [ ] Environment: Node
- [ ] Build command: `npm install`
- [ ] Start command: `npm start`
- [ ] Add environment variables:
  - `SUPABASE_URL`
  - `SUPABASE_KEY`
  - `JWT_SECRET`
  - `NODE_ENV=production`

### ✅ Deploy

- [ ] First deploy successful
- [ ] API lives at: `https://your-api.onrender.com`
- [ ] Health check: `curl https://your-api.onrender.com/health`
- [ ] Auto-deployments on push to main enabled
- [ ] Webhook configured

---

## Production Hardening

### ✅ Security

- [ ] HTTPS enforced (auto via Vercel/Render)
- [ ] CORS restricted to frontend domain only
- [ ] Rate limiting: 100 req/15min
- [ ] JWT secret: Strong (32+ chars)
- [ ] Never log sensitive data
- [ ] Secrets rotated monthly

### ✅ Performance

- [ ] Frontend: Code splitting enabled
- [ ] Frontend: Lazy loading configured
- [ ] Backend: Database connection pooling
- [ ] Backend: Response compression enabled
- [ ] CDN: Vercel edge network active

### ✅ Monitoring

- [ ] Vercel: Analytics enabled
- [ ] Render: Error logs accessible
- [ ] Supabase: Backups configured
- [ ] Sentry or similar error tracking (optional)

---

## Testing & Quality

### ✅ Manual Testing

- [ ] Register new user
- [ ] Login with credentials
- [ ] Create dataset
- [ ] View dataset list
- [ ] Update dataset
- [ ] Delete dataset
- [ ] Check API audit logs

### ✅ Automated Testing

- [ ] Backend tests: `npm test` (backend/)
- [ ] Frontend tests: `npm test` (frontend/)
- [ ] Linting: `npm run lint` (both)
- [ ] Format check: `npm run format` (both)

### ✅ Load Testing (Optional)

```bash
# Install k6
# Create load-test.js with endpoints
# Run: k6 run load-test.js
```

- [ ] 100 concurrent users handled
- [ ] Response time < 500ms
- [ ] No errors under load

---

## Documentation

### ✅ Update Docs

- [ ] README.md reviewed
- [ ] ARCHITECTURE.md updated
- [ ] QUICK_START.md tested
- [ ] API endpoints documented
- [ ] Database schema confirmed
- [ ] Deployment steps clear

### ✅ Team Onboarding

- [ ] New dev can clone & run locally
- [ ] All secrets documented (not in code)
- [ ] Setup takes < 15 minutes
- [ ] No manual SQL needed (migrations ready)

---

## Post-Launch Validation

### ✅ Live System Check

- [ ] Frontend loads at production URL
- [ ] Backend API responds
- [ ] Authentication works
- [ ] Database queries fast
- [ ] No errors in logs
- [ ] Monitoring dashboards active

### ✅ Data Integrity

- [ ] User can register → login → create dataset
- [ ] Data persists across deployments
- [ ] Supabase backups working
- [ ] No data loss scenarios

### ✅ Compliance Ready

- [ ] Audit logs captured
- [ ] Error handling graceful
- [ ] No PII in logs
- [ ] GDPR terms ready (legal review)

---

## Maintenance Schedule

### ✅ Weekly

- [ ] Check error logs
- [ ] Monitor API latency
- [ ] Verify backups completed

### ✅ Monthly

- [ ] Rotate JWT secret (dev, production)
- [ ] Review & update dependencies
- [ ] Security audit (OWASP)
- [ ] Performance analysis

### ✅ Quarterly

- [ ] Penetration testing (optional)
- [ ] Compliance audit
- [ ] Capacity planning
- [ ] Disaster recovery drill

---

## Phase 2 Preparation

Ready to move to Phase 2 (Privacy & Policies)?

### ✅ Before Starting

- [ ] Phase 1 running stably in production
- [ ] Zero P1/P2 bugs outstanding
- [ ] Team trained on codebase
- [ ] Database schema finalized

### ✅ Phase 2 Deliverables

- [ ] Anonymization library integrated
- [ ] Policy-as-code engine (OPA/Cedar)
- [ ] Access control middleware
- [ ] Unit tests added
- [ ] Documentation updated

---

## Quick Reference

| What             | Command                    | Where                 |
| ---------------- | -------------------------- | --------------------- |
| Install deps     | `npm install --workspaces` | Root                  |
| Start locally    | `npm run dev --workspaces` | Root                  |
| Build frontend   | `npm run build`            | frontend/             |
| Start backend    | `npm start`                | backend/              |
| Run tests        | `npm test`                 | backend/ or frontend/ |
| Format code      | `npm run format`           | backend/ or frontend/ |
| Deploy to Vercel | `git push origin main`     | Automatic             |
| Deploy to Render | `git push origin main`     | Automatic             |

---

## Success Criteria ✅

✅ System deployed and live
✅ Zero P0 incidents
✅ Response time < 500ms
✅ 99.9% uptime
✅ All team members trained
✅ Documentation complete
✅ Backups verified
✅ Monitoring active
✅ Security hardened
✅ Ready for Phase 2

---

**You're ready to launch! 🚀**

_After deployment, monitor logs, gather user feedback, and plan Phase 2._
