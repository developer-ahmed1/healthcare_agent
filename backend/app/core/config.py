import os
import secrets

from dotenv import load_dotenv
from pydantic import BaseModel

load_dotenv()


class Settings(BaseModel):
    dataset_path: str = os.getenv(
        "DATASET_PATH", r"D:\hack-nation hackathon\VF_Hackathon_Dataset_India_Large.xlsx"
    )
    databricks_host: str = os.getenv("DATABRICKS_HOST", "")
    databricks_token: str = os.getenv("DATABRICKS_TOKEN", "")
    databricks_sql_warehouse_id: str = os.getenv("DATABRICKS_SQL_WAREHOUSE_ID", "")
    uc_bronze_table: str = os.getenv("UC_BRONZE_TABLE", "")
    uc_silver_table: str = os.getenv("UC_SILVER_TABLE", "")
    vector_search_endpoint: str = os.getenv("VECTOR_SEARCH_ENDPOINT", "")
    vector_search_index: str = os.getenv("VECTOR_SEARCH_INDEX", "")
    vector_search_result_columns: str = os.getenv(
        "VECTOR_SEARCH_RESULT_COLUMNS", "name,text,content,chunk_text"
    )
    mlflow_tracking_uri: str = os.getenv("MLFLOW_TRACKING_URI", "")
    mlflow_experiment_name: str = os.getenv("MLFLOW_EXPERIMENT_NAME", "")
    agent_bricks_endpoint: str = os.getenv("AGENT_BRICKS_ENDPOINT", "")

    # Comma-separated list of allowed CORS origins. Defaults to local dev only.
    allowed_origins: str = os.getenv(
        "CAREMAP_ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    )

    # Optional admin diagnostics token. If empty, /api/admin/diagnostics is denied.
    admin_token: str = os.getenv("CAREMAP_ADMIN_TOKEN", "")

    # Generated only-in-memory if not provided; used to secure the hidden admin route.
    runtime_admin_token: str = ""


settings = Settings()
if not settings.admin_token:
    settings.runtime_admin_token = secrets.token_urlsafe(24)
