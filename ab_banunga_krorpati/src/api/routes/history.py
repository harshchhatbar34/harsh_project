"""
History routes.

GET /api/v1/history — recent game rounds from CSV data
"""
import logging

from fastapi import APIRouter, HTTPException, Query

from src.api.schemas.responses import HistoryItem, HistoryResponse
from src.ml.predictor import predictor

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1", tags=["History"])


@router.get("/history", response_model=HistoryResponse)
async def get_history(limit: int = Query(50, ge=1, le=500)):
    """Return the most recent game rounds."""
    if predictor.df is None:
        raise HTTPException(503, "Data not loaded.")

    rows = predictor.df.tail(limit)[["Datetime", "Winner"]].copy()
    rows["Datetime"] = rows["Datetime"].dt.strftime("%d-%m-%y %H:%M:%S")

    history = [
        HistoryItem(time=r["Datetime"], winner=r["Winner"])
        for _, r in rows.iloc[::-1].iterrows()
    ]
    return HistoryResponse(history=history, count=len(history))
