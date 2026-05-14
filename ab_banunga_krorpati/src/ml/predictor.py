"""ML model registry — loads, manages, and runs predictions."""
import json
import logging
import os
from datetime import datetime
from typing import Optional

import joblib
import numpy as np
import pandas as pd

from src.config.settings import settings
from src.ml.features import FEATURE_COLS, build_live_row, load_data

logger = logging.getLogger(__name__)

MODEL_NAMES = ["random_forest", "gradient_boosting", "xgboost"]


class Predictor:
    def __init__(self) -> None:
        self._models: dict = {}
        self._best_name: Optional[str] = None
        self._metadata: dict = {}
        self._df: Optional[pd.DataFrame] = None

    def load(self) -> None:
        meta_path = os.path.join(settings.MODEL_DIR, "metadata.json")
        if not os.path.exists(meta_path):
            logger.warning("No trained models found. Run scripts/train.py first.")
            return

        with open(meta_path) as f:
            self._metadata = json.load(f)
        self._best_name = self._metadata.get("best_model")

        for name in MODEL_NAMES:
            path = os.path.join(settings.MODEL_DIR, f"{name}.pkl")
            if os.path.exists(path):
                self._models[name] = joblib.load(path)
                logger.info("Loaded model: %s", name)

        if os.path.exists(settings.DATA_PATH):
            self._df = load_data(settings.DATA_PATH)
            logger.info("Loaded %d rounds from %s", len(self._df), settings.DATA_PATH)

    def reload(self) -> None:
        self._models.clear()
        self._best_name = None
        self._metadata = {}
        self._df = None
        self.load()

    @property
    def ready(self) -> bool:
        return bool(self._models and self._best_name and self._df is not None)

    @property
    def metadata(self) -> dict:
        return self._metadata

    @property
    def df(self) -> Optional[pd.DataFrame]:
        return self._df

    def predict(self, now: datetime) -> dict:
        if not self.ready:
            raise RuntimeError("Models not ready. Run scripts/train.py first.")

        recent = self._df.tail(50)
        row = build_live_row(recent, now).reshape(1, -1)

        per_model: dict = {}
        proba_sum = 0.0
        votes_b = 0

        for name, model in self._models.items():
            if hasattr(model, "predict_proba"):
                pb = float(model.predict_proba(row)[0][1])
            else:
                pb = float(model.predict(row)[0])
            winner = "Player B" if pb >= 0.5 else "Player A"
            per_model[name] = {"predicted": winner, "confidence_B": round(pb, 4)}
            proba_sum += pb
            votes_b += int(pb >= 0.5)

        avg_pb = proba_sum / len(self._models)

        best_model = self._models[self._best_name]
        if hasattr(best_model, "predict_proba"):
            best_pb = float(best_model.predict_proba(row)[0][1])
        else:
            best_pb = float(best_model.predict(row)[0])

        predicted_winner   = "Player B" if best_pb >= 0.5 else "Player A"
        confidence         = best_pb if predicted_winner == "Player B" else (1 - best_pb)
        ensemble_winner    = "Player B" if avg_pb >= 0.5 else "Player A"
        ensemble_confidence = avg_pb if ensemble_winner == "Player B" else (1 - avg_pb)

        return {
            "predicted_winner":    predicted_winner,
            "confidence":          round(confidence * 100, 1),
            "ensemble_winner":     ensemble_winner,
            "ensemble_confidence": round(ensemble_confidence * 100, 1),
            "model_used":          self._best_name,
            "votes_for_b":         votes_b,
            "total_models":        len(self._models),
            "per_model":           per_model,
        }


# Single shared instance
predictor = Predictor()
