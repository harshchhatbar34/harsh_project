from datetime import datetime
from typing import Dict, List, Optional

from pydantic import BaseModel


# ── Prediction ────────────────────────────────────────────────────────────────

class PerModelResult(BaseModel):
    predicted: str
    confidence_B: float


class PredictionResponse(BaseModel):
    id: int
    predicted_winner: str
    confidence: float
    ensemble_winner: str
    ensemble_confidence: float
    model_used: str
    votes_for_b: int
    total_models: int
    per_model: Dict[str, PerModelResult]
    predicted_at: str


class PredictionRecord(BaseModel):
    id: int
    predicted_at: str
    predicted_winner: str
    confidence: float
    ensemble_winner: str
    ensemble_confidence: float
    model_used: str
    actual_winner: Optional[str]
    was_correct: Optional[bool]

    class Config:
        from_attributes = True


class PredictionListResponse(BaseModel):
    predictions: List[PredictionRecord]
    total: int


class ResultUpdateResponse(BaseModel):
    id: int
    actual_winner: str
    was_correct: bool
    message: str


# ── History ───────────────────────────────────────────────────────────────────

class HistoryItem(BaseModel):
    time: str
    winner: str


class HistoryResponse(BaseModel):
    history: List[HistoryItem]
    count: int


# ── Stats ─────────────────────────────────────────────────────────────────────

class WinStat(BaseModel):
    wins: int
    pct: float


class StreakInfo(BaseModel):
    winner: str
    count: int


class DailyRecord(BaseModel):
    date: str
    total: int
    a_wins: int
    b_wins: int


class PredictionAccuracy(BaseModel):
    total_predictions: int
    evaluated: int
    correct: int
    accuracy_pct: float


class StatsResponse(BaseModel):
    overall: Dict[str, WinStat]
    last_100: Dict[str, WinStat]
    current_streak: StreakInfo
    daily: List[DailyRecord]
    prediction_accuracy: PredictionAccuracy


# ── Model ─────────────────────────────────────────────────────────────────────

class ModelMetrics(BaseModel):
    cv_accuracy: float
    cv_std: float
    in_sample_f1_A: Optional[float] = None
    in_sample_f1_B: Optional[float] = None


class ModelInfoResponse(BaseModel):
    best_model: str
    best_cv_accuracy: float
    models: Dict[str, ModelMetrics]
    total_samples: int
    trained_at: str
    data_from: str
    data_to: str


class RetrainResponse(BaseModel):
    status: str
    best_model: str
    best_cv_accuracy: float
    output: str


# ── Health ────────────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str
    models_ready: bool
    env: str
    version: str = "1.0.0"
