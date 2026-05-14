"""Feature engineering for casino winner prediction."""
from datetime import datetime

import numpy as np
import pandas as pd

LAGS = [1, 2, 3, 5, 10, 20]
ROLL_WINDOWS = [5, 10, 20, 50]

FEATURE_COLS: list[str] = (
    ["hour", "minute", "day_of_week", "day_of_month", "month", "last_winner", "streak"]
    + [f"lag_{l}" for l in LAGS]
    + [f"roll_mean_{w}" for w in ROLL_WINDOWS]
)


def load_data(csv_path: str) -> pd.DataFrame:
    df = pd.read_csv(csv_path)
    df["Datetime"] = pd.to_datetime(df["Formatted_Time"], format="%d-%m-%y %H:%M:%S")
    df = df.sort_values("Datetime").reset_index(drop=True)
    df["target"] = (df["Winner"] == "Player B").astype(int)
    return df


def _build_streaks(series: pd.Series) -> pd.Series:
    streaks, streak, prev = [], 0, None
    for val in series:
        streak = (streak + 1) if val == prev else 1
        streaks.append(streak)
        prev = val
    return pd.Series(streaks, index=series.index)


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["hour"]         = df["Datetime"].dt.hour
    df["minute"]       = df["Datetime"].dt.minute
    df["day_of_week"]  = df["Datetime"].dt.dayofweek
    df["day_of_month"] = df["Datetime"].dt.day
    df["month"]        = df["Datetime"].dt.month
    for lag in LAGS:
        df[f"lag_{lag}"] = df["target"].shift(lag)
    for w in ROLL_WINDOWS:
        df[f"roll_mean_{w}"] = df["target"].shift(1).rolling(w).mean()
    df["streak"]      = _build_streaks(df["target"]).shift(1)
    df["last_winner"] = df["target"].shift(1)
    return df.dropna(subset=FEATURE_COLS).reset_index(drop=True)


def _last_streak(series: np.ndarray) -> int:
    if len(series) == 0:
        return 1
    val, streak = series[-1], 0
    for v in reversed(series):
        if v == val:
            streak += 1
        else:
            break
    return streak


def build_live_row(recent: pd.DataFrame, now: datetime) -> np.ndarray:
    """Build a single feature vector for the NEXT prediction.

    `recent` must be sorted ascending and contain at least 50 rows with 'target'.
    """
    series = recent["target"].values
    row = {
        "hour":         now.hour,
        "minute":       now.minute,
        "day_of_week":  now.weekday(),
        "day_of_month": now.day,
        "month":        now.month,
        "last_winner":  float(series[-1]),
        "streak":       float(_last_streak(series)),
    }
    for lag in LAGS:
        row[f"lag_{lag}"] = float(series[-lag])
    for w in ROLL_WINDOWS:
        row[f"roll_mean_{w}"] = float(series[-w:].mean())
    return np.array([row[c] for c in FEATURE_COLS], dtype=np.float32)
