"""
Model management routes.

GET  /api/v1/model         — model info & CV scores
POST /api/v1/model/retrain — trigger full retraining
"""
import logging
import os
import subprocess
import sys

from fastapi import APIRouter, HTTPException

from src.api.schemas.responses import ModelInfoResponse, ModelMetrics, RetrainResponse
from src.config.settings import settings
from src.ml.predictor import predictor

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1", tags=["Model"])

TRAIN_SCRIPT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "scripts", "train.py")


@router.get("/model", response_model=ModelInfoResponse)
async def model_info():
    """Return current model metadata and cross-validation scores."""
    meta = predictor.metadata
    if not meta:
        raise HTTPException(503, "No model trained yet. POST /api/v1/model/retrain first.")

    return ModelInfoResponse(
        best_model=meta["best_model"],
        best_cv_accuracy=meta["best_cv_accuracy"],
        models={
            name: ModelMetrics(
                cv_accuracy=m["cv_accuracy"],
                cv_std=m["cv_std"],
                in_sample_f1_A=m.get("in_sample_f1_A"),
                in_sample_f1_B=m.get("in_sample_f1_B"),
            )
            for name, m in meta.get("models", {}).items()
        },
        total_samples=meta.get("total_samples", 0),
        trained_at=meta.get("trained_at", ""),
        data_from=meta.get("data_from", ""),
        data_to=meta.get("data_to", ""),
    )


@router.post("/model/retrain", response_model=RetrainResponse)
async def retrain():
    """Retrain all ML models synchronously and hot-reload them."""
    script = os.path.abspath(TRAIN_SCRIPT)
    if not os.path.exists(script):
        raise HTTPException(500, f"Training script not found: {script}")

    logger.info("Starting model retraining via %s", script)
    result = subprocess.run(
        [sys.executable, script, "--data", settings.DATA_PATH, "--model-dir", settings.MODEL_DIR],
        capture_output=True,
        text=True,
        cwd=os.path.dirname(script),
    )

    if result.returncode != 0:
        logger.error("Training failed:\n%s", result.stderr)
        raise HTTPException(500, f"Training failed:\n{result.stderr[-1000:]}")

    predictor.reload()
    meta = predictor.metadata

    return RetrainResponse(
        status="retrained",
        best_model=meta.get("best_model", ""),
        best_cv_accuracy=meta.get("best_cv_accuracy", 0.0),
        output=result.stdout[-2000:],
    )
