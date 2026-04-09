# Sponsor AI — MVP

AI-powered influencer marketplace connecting brands and creators.

---

## Project Structure

```
sponsor-ai/
├── backend/    FastAPI + PostgreSQL + OpenAI
└── frontend/   React + Vite + Tailwind
```

---

## Demo Accounts (seeded on first run)

| Role       | Email             | Password   |
|------------|-------------------|------------|
| Brand      | brand@demo.com    | demo1234   |
| Influencer | amara@demo.com    | demo1234   |
| Influencer | tunde@demo.com    | demo1234   |
| Influencer | zara@demo.com     | demo1234   |
| Influencer | kwame@demo.com    | demo1234   |
| Influencer | leila@demo.com    | demo1234   |

---

## Local Development

### Backend

```bash
cd backend

# Create venv
python -m venv venv && source venv/bin/activate

# Install deps
pip install -r requirements.txt

# Copy env
cp .env.example .env
# Edit .env — set DATABASE_URL and optionally OPENAI_API_KEY

# Start Postgres (Docker shortcut)
docker run -d --name pg -e POSTGRES_USER=user -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=sponsorai -p 5432:5432 postgres:16

# Run
uvicorn app.main:app --reload --port 8080
```

API docs: http://localhost:8080/docs

### Frontend

```bash
cd frontend

npm install

cp .env.example .env
# VITE_API_URL=http://localhost:8080

npm run dev
```

App: http://localhost:5173

---

## AI Matching Logic

Rule-based weighted scoring (MVP v1):

| Signal       | Weight |
|--------------|--------|
| Platform     | 30%    |
| Engagement   | 25%    |
| Niche        | 25%    |
| Location     | 20%    |

Upgrade path: replace `calculate_match_score()` in
`backend/app/services/matching.py` with an ML model trained on deal
conversion outcomes (XGBoost or LightGBM works well here).

### OpenAI Proposal Generation

Set `OPENAI_API_KEY` in backend `.env`. If not set, the proposal
endpoint falls back to a deterministic template — the app works
either way.

---

## Cloud Run Deployment (Backend)

```bash
cd backend

# Build & push
gcloud builds submit --tag gcr.io/YOUR_PROJECT/sponsor-ai-api

# Deploy
gcloud run deploy sponsor-ai-api \
  --image gcr.io/YOUR_PROJECT/sponsor-ai-api \
  --platform managed \
  --region africa-south1 \
  --allow-unauthenticated \
  --set-env-vars DATABASE_URL=postgresql://...,SECRET_KEY=...,OPENAI_API_KEY=sk-...
```

Use Cloud SQL (PostgreSQL) for the managed DB. Connect via Cloud SQL
Auth Proxy or the private IP in the same VPC.

---

## Cloudflare Pages Deployment (Frontend)

```bash
cd frontend
npm run build
# Output: dist/
```

In Cloudflare Pages:
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://your-cloud-run-url`

---

## Environment Variables

### Backend `.env`

```
DATABASE_URL=postgresql://user:password@localhost:5432/sponsorai
SECRET_KEY=change-this-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080
OPENAI_API_KEY=sk-...           # optional — falls back to template
FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`

```
VITE_API_URL=http://localhost:8080
```

---

## Monetisation Hooks (not yet implemented)

- [ ] Stripe integration for commission on deal value (10–20%)
- [ ] Subscription tiers (Free / Pro) — gate AI features behind Pro
- [ ] Usage tracking table ready for analytics

---

## Upgrade Roadmap

| Phase | Feature |
|-------|---------|
| v1.1  | WebSocket real-time chat |
| v1.2  | PDF contract generation |
| v1.3  | ML matching model (sklearn → GCP Vertex AI) |
| v1.4  | Stripe payments + commission engine |
| v2.0  | Campaign analytics dashboard |
