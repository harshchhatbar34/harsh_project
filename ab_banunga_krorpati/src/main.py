"""
Casino Winner Predictor — FastAPI Application Entry Point
"""
import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from src.api.routes import history, model, predict, stats
from src.api.schemas.responses import HealthResponse
from src.config.settings import settings
from src.db.database import init_db
from src.ml.predictor import predictor

# ── Logging ────────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL),
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)


# ── Lifespan ───────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting %s [%s]", settings.APP_NAME, settings.ENV)

    # 1. Create DB tables
    await init_db()
    logger.info("Database initialised: %s", settings.DATABASE_URL)

    # 2. Load ML models
    predictor.load()
    if predictor.ready:
        logger.info("Models loaded. Best: %s", predictor.metadata.get("best_model"))
    else:
        logger.warning("No models found — run scripts/train.py to train.")

    yield

    logger.info("Shutting down %s", settings.APP_NAME)


# ── App ────────────────────────────────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="AI-powered next-round winner predictor for casino game data",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if settings.ENV == "development" else [],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Routes ─────────────────────────────────────────────────────────────────────
app.include_router(predict.router)
app.include_router(history.router)
app.include_router(stats.router)
app.include_router(model.router)


@app.get("/config", tags=["System"])
async def frontend_config():
    """Expose runtime config to the frontend (API base URL, etc.)."""
    return {"apiUrl": settings.FRONTEND_API_URL}


@app.get("/health", response_model=HealthResponse, tags=["System"])
async def health():
    return HealthResponse(
        status="ok",
        models_ready=predictor.ready,
        env=settings.ENV,
    )


# ── Static Frontend ────────────────────────────────────────────────────────────
_frontend = os.path.join(os.path.dirname(__file__), "..", "frontend")
if os.path.isdir(_frontend):
    app.mount("/", StaticFiles(directory=_frontend, html=True), name="frontend")


# ── Dev entrypoint ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "src.main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.ENV == "development",
    )
