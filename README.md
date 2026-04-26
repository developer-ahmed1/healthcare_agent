# CareMap · Trusted Healthcare AI

Agentic healthcare facility discovery for India. Multi-page Next.js UI on top of a FastAPI service that blends a local 10k-facility dataset with Databricks (Unity Catalog SQL + Mosaic Vector Search + MLflow tracing).

## Repository

```
backend/    FastAPI service: search, trust scoring, assistant, admin diagnostics
frontend/   Next.js 16 + Tailwind v4 UI (multi-page)
03_Serving_a_Nation.docx.md     Hackathon brief
VF_Hackathon_Dataset_India_Large.xlsx   10k facility dataset
```

## Frontend pages

- `/` — Home: hero, natural-language search bar, location filter, example prompts, CTA.
- `/results` — Discover: cards (trust badge, location, services, trust bar), filters (trust min, status, services), sort (best match / highest trust / name).
- `/facility/[id]` — Facility profile: trust gauge, services with icons, 4-bar trust breakdown, contradiction notes, evidence cards.
- `/insights` — Plain-language explainability with optional advanced view (formula).
- `/architecture` — Tabs: System flow, Data pipeline, Class diagram (clean SVG-based, no raw Mermaid in UI).
- `/admin` — Hidden internal diagnostics (not linked from main nav).
- Conversational assistant — `Ask CareMap` floating panel on every public page.

## Backend endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET  | `/api/health` | Liveness |
| GET  | `/api/config-status` | Redacted config + which env vars are missing |
| GET  | `/api/databricks/verify` | Live SQL + Unity silver + Vector Search probes |
| POST | `/api/query` | Hybrid (smart) or keyword facility search |
| GET  | `/api/facility/{id}` | Full facility detail + trust + extracted claims |
| POST | `/api/assistant` | Grounded chat answer (uses internal search, never hallucinates) |
| GET  | `/api/admin/diagnostics` | **Auth-gated**, returns 404 unless `CAREMAP_ADMIN_TOKEN` is set and a matching `Authorization: Bearer …` header is sent |

## Run locally

Backend:

```bash
cd backend
python -m pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

## Configuration

Copy `backend/.env.example` to `backend/.env` and set:

- `DATABRICKS_HOST`, `DATABRICKS_TOKEN`, `DATABRICKS_SQL_WAREHOUSE_ID`
- `UC_BRONZE_TABLE`, `UC_SILVER_TABLE`
- `VECTOR_SEARCH_ENDPOINT`, `VECTOR_SEARCH_INDEX`, `VECTOR_SEARCH_RESULT_COLUMNS`
- `MLFLOW_TRACKING_URI`, `MLFLOW_EXPERIMENT_NAME`
- `AGENT_BRICKS_ENDPOINT`
- `CAREMAP_ALLOWED_ORIGINS` (defaults to `http://localhost:3000,http://127.0.0.1:3000`)
- `CAREMAP_ADMIN_TOKEN` (optional; leave blank to fully disable `/api/admin/diagnostics`)

Verify with `GET /api/config-status` and `GET /api/databricks/verify`.

The backend works entirely against the local Excel dataset when Databricks credentials are missing (keyword mode), and seamlessly upgrades to Mosaic Vector Search + Unity SQL when credentials are present (smart mode).

## Security & UX hardening

- **No raw error leakage**: every exception is logged server-side and a generic, friendly JSON message is returned to the client. The frontend translates HTTP errors into UI-friendly banners.
- **CORS is locked down** to `http://localhost:3000` / `http://127.0.0.1:3000` by default; override via `CAREMAP_ALLOWED_ORIGINS`.
- **SQL is fully parameterized** (Databricks Statement Execution `parameters` field). Table identifiers are validated against a strict regex allowlist, eliminating identifier-injection vectors.
- **Admin route fails closed**: `/api/admin/diagnostics` returns `404` (not `401`) unless an explicit `CAREMAP_ADMIN_TOKEN` is configured *and* the request supplies a matching bearer token. Comparison is constant-time.
- **Hardening headers** on every response: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy: geolocation=(self), microphone=()`.
- **Input limits** via Pydantic: query ≤ 300 chars, state/city ≤ 80, focus ≤ 40, limit clamped to 1–25, assistant question ≤ 500.
- **No secrets in responses**: `/api/config-status` redacts the warehouse id and never exposes the token.
- **Facility id allowlist**: `/api/facility/{id}` only accepts ids matching `^vf-\d{1,7}$`.

## Tech stack

- Backend: FastAPI 0.x, Pydantic 2, MLflow, Databricks REST APIs (SQL Statements + Vector Search).
- Frontend: Next.js 16 (App Router) + React 19, Tailwind CSS v4 (CSS-first config), `lucide-react` icons.
