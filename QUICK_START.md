# Quick Start — Get Running in 5 Minutes

## 1. Install Dependencies

```bash
# Install both frontend and backend
npm install --workspaces

# Or manually:
cd frontend && npm install && cd ..
cd backend && npm install
```

## 2. Setup Environment Files

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your Supabase credentials

# Frontend
cd frontend
cp .env.example .env
# No changes needed for local dev
```

## 3. Start Services

**Terminal 1:**

```bash
cd backend
npm run dev
```

**Terminal 2:**

```bash
cd frontend
npm run dev
```

## 4. Open Browser

Visit: **http://localhost:5173**

You'll see:

- ✅ Dashboard with mock data
- ✅ Datasets page
- ✅ Upload form
- ✅ Settings page

## 5. Test Backend API

```bash
# Health check
curl http://localhost:3000/health

# Expected response:
# {"status":"ok","timestamp":"2024-01-16T...","environment":"development"}
```

## Project Structure at a Glance

```
data_Exchange/
├── frontend/           (Vite + React + Tailwind)
│   ├── src/
│   │   ├── pages/      (Dashboard, Datasets, Upload, Settings)
│   │   ├── components/ (Navigation)
│   │   ├── api/        (API client)
│   │   └── store/      (State management)
│   └── package.json
│
├── backend/            (Express.js)
│   ├── src/
│   │   ├── routes/     (auth, datasets, usage, policies)
│   │   ├── config/     (logger, supabase)
│   │   ├── middleware/ (error handler, auth)
│   │   ├── utils/      (encryption)
│   │   └── server.js   (main entry)
│   └── package.json
│
├── .github/workflows/  (CI/CD)
├── plan document.md    (Project plan)
├── README.md           (Full setup guide)
├── ARCHITECTURE.md     (Technical deep dive)
└── QUICK_START.md      (This file)
```

## Key Technologies

| Layer    | Tech                    | Purpose                    |
| -------- | ----------------------- | -------------------------- |
| Frontend | Vite + React + Tailwind | Fast UI development        |
| Backend  | Node.js + Express       | RESTful API                |
| Auth     | Supabase + JWT          | User authentication        |
| Database | PostgreSQL (Supabase)   | Metadata storage           |
| Deploy   | Vercel + Render         | Production hosting         |
| CI/CD    | GitHub Actions          | Automated testing & deploy |

## What's Pre-Built?

✅ User authentication (register/login/verify)
✅ Dataset CRUD operations
✅ Usage tracking & metering
✅ Audit logging
✅ API error handling
✅ Responsive UI with Tailwind CSS
✅ State management (Zustand)
✅ GitHub Actions CI/CD

## What's Next?

### Phase 2: Privacy & Policies

- [ ] Anonymization engine (masking, tokenization)
- [ ] Policy-as-code (OPA/Cedar)
- [ ] Data access policies

### Phase 3: Billing

- [ ] Stripe integration
- [ ] Usage-based metering
- [ ] Invoice generation

### Phase 4: Clean-Room Analytics

- [ ] Federated queries (DuckDB/Trino)
- [ ] K-anonymity checks
- [ ] Differential privacy

### Phase 5: Compliance

- [ ] DSR (Data Subject Rights) automation
- [ ] GDPR/CCPA compliance
- [ ] SOC 2 evidence packs

### Phase 6: AI (Late Stage)

- [ ] Dataset recommendations
- [ ] Intelligent masking
- [ ] Anomaly detection

## Deployment

### Frontend → Vercel

```bash
cd frontend
npm run build
vercel deploy --prod
```

### Backend → Render

Push to GitHub `main` branch:

```bash
git push origin main
```

Render auto-deploys via webhook.

## Troubleshooting

### Backend won't start

```bash
# Kill any existing process on port 3000
lsof -i :3000 | grep node | awk '{print $2}' | xargs kill -9
npm run dev
```

### Supabase connection fails

- Check `.env` has correct `SUPABASE_URL` and `SUPABASE_KEY`
- Verify Supabase project exists
- Run: `curl $SUPABASE_URL/auth/v1/health`

### Tailwind CSS not loading

```bash
cd frontend
npm run build
npm run dev
```

### Port already in use

```bash
# Frontend (port 5173)
lsof -i :5173 | kill -9

# Backend (port 3000)
lsof -i :3000 | kill -9
```

## Support

For detailed docs, see:

- [README.md](README.md) — Full setup guide
- [ARCHITECTURE.md](ARCHITECTURE.md) — Technical details
- [plan document.md](plan%20document.md) — Project overview

---

**Happy hacking! 🚀**
