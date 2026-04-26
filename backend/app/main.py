import logging
import os
import time
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.api.routes import router
from app.core.config import settings

os.environ.setdefault("PYTHONUTF8", "1")
os.environ.setdefault("PYTHONIOENCODING", "utf-8")

logger = logging.getLogger("caremap.api")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Pre-warm the dataset on startup (avoids first-request latency).
    try:
        from app.services.dataset_loader import load_facilities

        count = len(load_facilities())
        logger.info("Dataset preloaded: %s facilities", count)
    except Exception as exc:  # pragma: no cover
        logger.warning("Dataset preload skipped: %s", exc)
    yield


app = FastAPI(
    title="CareMap Healthcare Intelligence API",
    version="0.2.0",
    description="Trust-aware healthcare facility discovery (FastAPI + Databricks).",
    lifespan=lifespan,
)


def _allowed_origins() -> list[str]:
    raw = (settings.allowed_origins or "").strip()
    if not raw or raw == "*":
        # Sensible defaults for local dev. CORS is restricted to localhost
        # to avoid leaking the trust API to arbitrary origins.
        return [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ]
    return [o.strip() for o in raw.split(",") if o.strip()]


app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Request-Id"],
    max_age=600,
)


@app.middleware("http")
async def request_id_and_timing(request: Request, call_next):
    rid = request.headers.get("X-Request-Id") or uuid.uuid4().hex[:12]
    start = time.perf_counter()
    response = None
    try:
        response = await call_next(request)
    except Exception:
        logger.exception("Unhandled error during %s %s rid=%s", request.method, request.url.path, rid)
        response = JSONResponse(
            status_code=500,
            content={"error": "internal_error", "message": "Something went wrong on our end."},
        )
    duration_ms = round((time.perf_counter() - start) * 1000, 1)
    response.headers["X-Request-Id"] = rid
    # Hardening headers: prevent leaks/MIME sniffing/clickjacking.
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "no-referrer")
    response.headers.setdefault("Permissions-Policy", "geolocation=(self), microphone=()")
    response.headers["X-Response-Time-ms"] = str(duration_ms)
    logger.info(
        "%s %s -> %s in %sms rid=%s",
        request.method,
        request.url.path,
        response.status_code,
        duration_ms,
        rid,
    )
    return response


@app.exception_handler(StarletteHTTPException)
async def http_exc_handler(request: Request, exc: StarletteHTTPException):
    # Don't echo internal detail strings to clients verbatim.
    safe_messages = {
        400: "The request couldn't be processed.",
        401: "Not authorized.",
        403: "You don't have access to this resource.",
        404: "We couldn't find what you were looking for.",
        405: "Method not allowed.",
        413: "Payload too large.",
        429: "Too many requests. Please slow down.",
        500: "Something went wrong on our end.",
    }
    message = safe_messages.get(exc.status_code, "Request failed.")
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.status_code, "message": message},
    )


@app.exception_handler(RequestValidationError)
async def validation_exc_handler(request: Request, exc: RequestValidationError):
    # Return a generic message but log the structured detail server-side.
    logger.info("validation_error path=%s detail=%s", request.url.path, exc.errors())
    return JSONResponse(
        status_code=400,
        content={"error": "validation_failed", "message": "That request couldn't be validated."},
    )


app.include_router(router, prefix="/api")
