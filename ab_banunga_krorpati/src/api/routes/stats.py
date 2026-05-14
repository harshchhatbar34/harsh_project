"""
Stats routes.

GET /api/v1/stats — win statistics + daily breakdown + prediction accuracy
"""
import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.api.schemas.responses import (
    DailyRecord,
    PredictionAccuracy,
    StatsResponse,
    StreakInfo,
    WinStat,
)
from src.db.database import get_db
from src.db.models import Prediction
from src.ml.predictor import predictor

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1", tags=["Stats"])


def _last_streak(series) -> tuple[str, int]:
    val = series[-1]
    count = 0
    for v in reversed(series):
        if v == val:
            count += 1
        else:
            break
    winner = "Player B" if val == 1 else "Player A"
    return winner, count


@router.get("/stats", response_model=StatsResponse)
async def get_stats(db: AsyncSession = Depends(get_db)):
    if predictor.df is None:
        raise HTTPException(503, "Data not loaded.")

    df = predictor.df.copy()
    total = len(df)

    a_wins = int((df["target"] == 0).sum())
    b_wins = int((df["target"] == 1).sum())

    last100 = df.tail(100)
    a_100 = int((last100["target"] == 0).sum())
    b_100 = int((last100["target"] == 1).sum())

    streak_winner, streak_count = _last_streak(df["target"].values)

    # Daily stats (last 7 days)
    df["date"] = df["Datetime"].dt.date
    daily_raw = (
        df.groupby("date")["target"]
        .agg(total="count", b_wins=lambda x: (x == 1).sum())
        .reset_index()
    )
    daily_raw["a_wins"] = daily_raw["total"] - daily_raw["b_wins"]
    daily = [
        DailyRecord(
            date=str(r["date"]),
            total=int(r["total"]),
            a_wins=int(r["a_wins"]),
            b_wins=int(r["b_wins"]),
        )
        for _, r in daily_raw.tail(7).iterrows()
    ]

    # Prediction accuracy from DB
    all_preds = await db.execute(select(Prediction.was_correct))
    results = all_preds.scalars().all()
    evaluated = [r for r in results if r is not None]
    correct = [r for r in evaluated if r is True]

    return StatsResponse(
        overall={
            "Player A": WinStat(wins=a_wins, pct=round(a_wins / total * 100, 1)),
            "Player B": WinStat(wins=b_wins, pct=round(b_wins / total * 100, 1)),
        },
        last_100={
            "Player A": WinStat(wins=a_100, pct=round(a_100, 1)),
            "Player B": WinStat(wins=b_100, pct=round(b_100, 1)),
        },
        current_streak=StreakInfo(winner=streak_winner, count=streak_count),
        daily=daily,
        prediction_accuracy=PredictionAccuracy(
            total_predictions=len(results),
            evaluated=len(evaluated),
            correct=len(correct),
            accuracy_pct=round(len(correct) / len(evaluated) * 100, 1) if evaluated else 0.0,
        ),
    )
