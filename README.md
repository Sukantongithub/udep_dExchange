# Universal Data Exchange Platform (UDEP) — Setup & Run Guide

## Project Structure

```
data_Exchange/
├── frontend/                   # Vite + React + Tailwind CSS
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   ├── pages/              # Page components
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── .env.example
│
├── backend/                    # Node.js + Express.js
│   ├── src/
│   │   ├── config/             # Configuration files
│   │   │   ├── logger.js
│   │   │   └── supabase.js
│   │   ├── middleware/         # Express middleware
│   │   │   └── errorHandler.js
│   │   ├── routes/             # API routes
│   │   │   ├── auth.js         # Authentication
│   │   │   ├── datasets.js     # Dataset CRUD
│   │   │   └── usage.js        # Usage tracking
│   │   └── server.js           # Main server entry
│   ├── package.json
│   ├── .env.example
│   └── logs/                   # Log files (auto-created)
│
├── .github/
│   └── workflows/              # GitHub Actions CI/CD
│       ├── ci.yml              # Run tests/lint on PR
│       └── deploy.yml          # Deploy on push to main
│
├── plan document.md            # Project plan
└── README.md                   # This file
```

## Prerequisites

- Node.js 18+ ([Download](https://nodejs.org))
- npm or yarn
- Git
- Supabase account ([https://supabase.com](https://supabase.com))
- Vercel account ([https://vercel.com](https://vercel.com))
- Render account ([https://render.com](https://render.com))
- Cloudflare R2 account ([https://dash.cloudflare.com](https://dash.cloudflare.com)) — Free: 10GB + 1M ops/month, **zero egress fees**

## Local Development Setup

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend (in another terminal)
cd frontend
npm install
```

### 2. Environment Variables

**Backend** — Create `backend/.env` from `.env.example`:

```bash
cp .env.example .env
```

Edit `backend/.env`:

```
PORT=3000
NODE_ENV=development
SUPABASE_URL=your-supabase-project-url
SUPABASE_KEY=your-supabase-anon-key
JWT_SECRET=your-super-secret-key-min-32-chars
FRONTEND_URL=http://localhost:5173
LOG_LEVEL=info
```

**Frontend** — Create `frontend/.env` from `.env.example`:

```bash
cp .env.example .env
```

Edit `frontend/.env`:

```
VITE_API_URL=http://localhost:3000
VITE_APP_NAME=UDEP
```

### 3. Start Services

**Terminal 1 — Backend:**

```bash
cd backend
npm run dev
```

Expected output:

```
🚀 UDEP Backend: http://localhost:3000
```

**Terminal 2 — Frontend:**

```bash
cd frontend
npm run dev
```

Expected output:

```
VITE v5.0.0  ready in 123 ms

➜  Local:   http://localhost:5173/
```

### 4. Verify Setup

- **Backend**: `curl http://localhost:3000/health`
- **Frontend**: Open http://localhost:5173 in browser
- **Dashboard**: You should see the UDEP dashboard with navigation menu

## API Endpoints

### Authentication

- `POST /auth/register` — Register new user
- `POST /auth/login` — Login user
- `GET /auth/verify` — Verify JWT token

### Datasets

- `GET /datasets` — List all datasets (auth required)
- `GET /datasets/:id` — Get dataset details (auth required)
- `POST /datasets` — Create new dataset (auth required)
- `PUT /datasets/:id` — Update dataset (auth required)
- `DELETE /datasets/:id` — Delete dataset (auth required)

### Usage Tracking

- `POST /usage/log` — Log usage event (auth required)
- `GET /usage/summary` — Get usage summary (auth required)

### Health

- `GET /health` — Server health check (no auth)

## Frontend Pages

| Page      | Route       | Purpose                 |
| --------- | ----------- | ----------------------- |
| Dashboard | `/`         | Overview, stats, charts |
| Datasets  | `/datasets` | List all datasets       |
| Upload    | `/upload`   | Upload new dataset      |
| Settings  | `/settings` | User settings           |

## Frontend Components

- `Navigation.jsx` — Sidebar navigation with active state
- Dashboard with Recharts graphs
- Dataset listing with preview/download/delete actions
- File upload with drag-and-drop

## Build & Deploy

### Frontend (Vercel)

```bash
cd frontend

# Build locally
npm run build

# Deploy to Vercel (if connected)
vercel deploy --prod
```

### Backend (Render)

```bash
cd backend

# Push to GitHub
git push origin main

# Render will auto-deploy via GitHub webhook
```

**Manual Render Deploy:**

1. Go to [render.com](https://render.com)
2. Create new Web Service
3. Connect GitHub repo
4. Set build command: `npm install`
5. Set start command: `npm start`
6. Add environment variables from `.env.example`

## Database Setup (Supabase)

### Create Tables

Run in Supabase SQL Editor:

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR UNIQUE NOT NULL,
  password VARCHAR NOT NULL,
  name VARCHAR,
  status VARCHAR DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Datasets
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

-- Usage Events
CREATE TABLE usage_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  dataset_id UUID REFERENCES datasets(id) ON DELETE CASCADE,
  event_type VARCHAR,
  amount NUMERIC,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS if needed
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_events ENABLE ROW LEVEL SECURITY;
```

## Testing

### Backend Tests

```bash
cd backend
npm test
```

### Frontend Tests

```bash
cd frontend
npm test
```

## Linting & Formatting

```bash
# Backend
cd backend
npm run lint
npm run format

# Frontend
cd frontend
npm run lint
npm run format
```

## CI/CD with GitHub Actions

Workflows are configured in `.github/workflows/`:

- **ci.yml**: Runs on every PR (lint, test)
- **deploy.yml**: Runs on merge to main (deploy to Vercel & Render)

Set up secrets in GitHub repo:

- `VERCEL_TOKEN`
- `VERCEL_PROJECT_ID`
- `VERCEL_ORG_ID`
- `RENDER_DEPLOY_HOOK`

## Roadmap

- ✅ Phase 1: Basic CRUD + Auth
- ✅ Phase 2: Anonymization engine + Policies
- ⏳ Phase 3: Billing integration (Stripe)
- ⏳ Phase 4: Clean-room queries (DuckDB/Trino)
- ⏳ Phase 5: Compliance & auditing
- ⏳ Phase 6: AI & recommendations

## Troubleshooting

### Backend won't start

```bash
# Check port 3000 is free
lsof -i :3000

# If occupied, kill process
kill -9 <PID>
```

### Supabase connection fails

- Verify `SUPABASE_URL` and `SUPABASE_KEY` in `.env`
- Check Supabase project is running
- Test with: `curl $SUPABASE_URL/auth/v1/health`

### Frontend can't reach backend

- Ensure backend is running on port 3000
- Check CORS is enabled in backend
- Verify `VITE_API_URL` is correct

### Tailwind CSS not working

```bash
cd frontend
npm run build
npm run dev
```

## Support & Contribution

- Report issues: Create GitHub issue
- Suggest features: Open GitHub discussion
- Contribute: Fork → Branch → PR

## License

MIT

---

**Built with ❤️ for secure, privacy-first data exchange**
