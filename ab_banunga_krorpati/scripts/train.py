"""
Model training script.

Usage:
    python scripts/train.py
    python scripts/train.py --data ./combined_data.csv --model-dir ./models
"""
import argparse
import json
import os
import sys

# Allow running from project root
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.metrics import classification_report
from sklearn.model_selection import TimeSeriesSplit
from xgboost import XGBClassifier

from src.ml.features import FEATURE_COLS, engineer_features, load_data

MODELS = {
    "random_forest": RandomForestClassifier(
        n_estimators=300, max_depth=12, min_samples_leaf=5, random_state=42, n_jobs=-1
    ),
    "gradient_boosting": GradientBoostingClassifier(
        n_estimators=300, max_depth=5, learning_rate=0.05, subsample=0.8, random_state=42
    ),
    "xgboost": XGBClassifier(
        n_estimators=300, max_depth=6, learning_rate=0.05,
        subsample=0.8, colsample_bytree=0.8,
        eval_metric="logloss", random_state=42, verbosity=0,
    ),
}


def _cv_score(model, X: np.ndarray, y: np.ndarray, n_splits: int = 5) -> np.ndarray:
    tscv = TimeSeriesSplit(n_splits=n_splits)
    scores = []
    for train_idx, val_idx in tscv.split(X):
        m = type(model)(**model.get_params())
        m.fit(X[train_idx], y[train_idx])
        scores.append(m.score(X[val_idx], y[val_idx]))
    return np.array(scores)


def train(data_path: str, model_dir: str) -> dict:
    os.makedirs(model_dir, exist_ok=True)

    print(f"\n{'='*60}")
    print(f"  Casino Winner Predictor  --  Training")
    print(f"{'='*60}")
    print(f"  Data      : {data_path}")
    print(f"  Model dir : {model_dir}")

    df = load_data(data_path)
    df = engineer_features(df)
    X = df[FEATURE_COLS].values.astype(np.float32)
    y = df["target"].values

    print(f"  Rows      : {len(df):,}  |  Features: {len(FEATURE_COLS)}")
    print(f"  A wins    : {(y==0).sum():,}  |  B wins: {(y==1).sum():,}\n")

    results: dict = {}
    best_score, best_name = -1.0, ""

    for name, model in MODELS.items():
        print(f"  [{name}] cross-validating ...", end="", flush=True)
        scores = _cv_score(model, X, y)
        mean, std = float(scores.mean()), float(scores.std())
        results[name] = {"cv_accuracy": mean, "cv_std": std}
        print(f"  accuracy = {mean:.4f} +/- {std:.4f}")
        if mean > best_score:
            best_score, best_name = mean, name

    print(f"\n  Training final models on full dataset ...")
    for name, model in MODELS.items():
        model.fit(X, y)
        path = os.path.join(model_dir, f"{name}.pkl")
        joblib.dump(model, path)

        report = classification_report(
            y, model.predict(X),
            target_names=["Player A", "Player B"],
            output_dict=True,
        )
        results[name]["in_sample_f1_A"] = round(report["Player A"]["f1-score"], 4)
        results[name]["in_sample_f1_B"] = round(report["Player B"]["f1-score"], 4)
        print(f"  [{name}] saved -> {path}")

    joblib.dump(FEATURE_COLS, os.path.join(model_dir, "feature_cols.pkl"))

    meta = {
        "best_model":       best_name,
        "best_cv_accuracy": best_score,
        "models":           results,
        "total_samples":    int(len(df)),
        "feature_cols":     FEATURE_COLS,
        "trained_at":       pd.Timestamp.now().isoformat(),
        "data_from":        str(df["Datetime"].min()),
        "data_to":          str(df["Datetime"].max()),
    }
    with open(os.path.join(model_dir, "metadata.json"), "w") as f:
        json.dump(meta, f, indent=2)

    print(f"\n  Best model : {best_name}  ({best_score:.4f})")
    print(f"{'='*60}\n")
    return meta


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", default="./combined_data.csv")
    parser.add_argument("--model-dir", default="./models")
    args = parser.parse_args()

    if not os.path.exists(args.data):
        print(f"ERROR: data file not found: {args.data}", file=sys.stderr)
        sys.exit(1)

    train(args.data, args.model_dir)
