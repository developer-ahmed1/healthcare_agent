# Backend MVP

FastAPI service for facility extraction, trust scoring, and explainable recommendations.

## Run locally

```bash
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Configure Databricks env

1. Copy `backend/.env.example` to `backend/.env`.
2. Fill your real Databricks values.
3. Do not commit `.env` (already ignored).

Check config wiring:

- `GET /api/config-status`
- `GET /api/health`

## API endpoints

- `GET /api/health`
- `GET /api/config-status`
- `POST /api/query`

Example payload:

```json
{
  "query": "emergency surgery 24/7 trauma",
  "state": "Bihar",
  "limit": 5
}
```

## Databricks inputs needed from you

Before wiring Databricks-native components, share:

1. Databricks workspace host URL.
2. Auth method (PAT or service principal token flow).
3. SQL Warehouse ID for Statement Execution API.
4. Unity Catalog catalog/schema names for bronze/silver tables.
5. Mosaic AI Vector Search endpoint/index names.
6. MLflow tracking URI and experiment path.

## Notes

- Current implementation can query Databricks Unity Catalog + Vector Search when env is configured.
- If Databricks query fails, it gracefully falls back to local dataset retrieval.
