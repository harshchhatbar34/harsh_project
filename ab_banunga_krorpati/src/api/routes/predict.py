"""
Prediction routes.

GET  /api/v1/predict               — run prediction & save to DB
GET  /api/v1/predictions           — list all stored predictions
POST /api/v1/predictions/{id}/result — record actual winner
"""
import logging
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.api.schemas.responses import (
    PredictionListResponse,
    PredictionRecord,
    PredictionResponse,
    ResultUpdateResponse,
)
from src.db.database import get_db
from src.db.models import Prediction
from src.ml.predictor import predictor

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1", tags=["Predictions"])


@router.get("/predict", response_model=PredictionResponse)
async def predict(db: AsyncSession = Depends(get_db)):
    """Run ML prediction for the next round and persist it to the database."""
    if not predictor.ready:
        raise HTTPException(503, "Models not ready. POST /api/v1/model/retrain first.")

    now = datetime.now()
    result = predictor.predict(now)

    record = Prediction(
        predicted_at=now,
        predicted_winner=result["predicted_winner"],
        confidence=result["confidence"],
        ensemble_winner=result["ensemble_winner"],
        ensemble_confidence=result["ensemble_confidence"],
        model_used=result["model_used"],
        votes_for_b=result["votes_for_b"],
        total_models=result["total_models"],
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)

    logger.info(
        "Prediction #%d: %s (%.1f%%) saved",
        record.id,
        record.predicted_winner,
        record.confidence,
    )

    return PredictionResponse(
        id=record.id,
        predicted_winner=result["predicted_winner"],
        confidence=result["confidence"],
        ensemble_winner=result["ensemble_winner"],
        ensemble_confidence=result["ensemble_confidence"],
        model_used=result["model_used"],
        votes_for_b=result["votes_for_b"],
        total_models=result["total_models"],
        per_model=result["per_model"],
        predicted_at=now.isoformat(),
    )


@router.get("/predictions", response_model=PredictionListResponse)
async def list_predictions(
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    """Return all stored predictions (most recent first)."""
    total_q = await db.execute(select(func.count()).select_from(Prediction))
    total = total_q.scalar_one()

    q = await db.execute(
        select(Prediction)
        .order_by(Prediction.predicted_at.desc())
        .offset(offset)
        .limit(limit)
    )
    rows = q.scalars().all()

    return PredictionListResponse(
        predictions=[
            PredictionRecord(
                id=r.id,
                predicted_at=r.predicted_at.strftime("%d-%m-%y %H:%M:%S"),
                predicted_winner=r.predicted_winner,
                confidence=r.confidence,
                ensemble_winner=r.ensemble_winner,
                ensemble_confidence=r.ensemble_confidence,
                model_used=r.model_used,
                actual_winner=r.actual_winner,
                was_correct=r.was_correct,
            )
            for r in rows
        ],
        total=total,
    )


@router.post("/predictions/{prediction_id}/result", response_model=ResultUpdateResponse)
async def record_result(
    prediction_id: int,
    actual_winner: str,
    db: AsyncSession = Depends(get_db),
):
    """Update a prediction with the actual round result (to track accuracy)."""
    if actual_winner not in ("Player A", "Player B"):
        raise HTTPException(400, "actual_winner must be 'Player A' or 'Player B'")

    q = await db.execute(select(Prediction).where(Prediction.id == prediction_id))
    record = q.scalar_one_or_none()
    if record is None:
        raise HTTPException(404, f"Prediction {prediction_id} not found")

    record.actual_winner = actual_winner
    record.was_correct = record.predicted_winner == actual_winner
    await db.commit()

    return ResultUpdateResponse(
        id=record.id,
        actual_winner=actual_winner,
        was_correct=record.was_correct,
        message="Result recorded successfully",
    )
