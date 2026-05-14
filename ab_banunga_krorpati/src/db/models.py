from datetime import datetime
from typing import Optional

from sqlalchemy import Boolean, DateTime, Float, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from src.db.database import Base


class Prediction(Base):
    """Stores every prediction request made by the API."""

    __tablename__ = "predictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    predicted_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), index=True
    )
    predicted_winner: Mapped[str] = mapped_column(String(20))
    confidence: Mapped[float] = mapped_column(Float)
    ensemble_winner: Mapped[str] = mapped_column(String(20))
    ensemble_confidence: Mapped[float] = mapped_column(Float)
    model_used: Mapped[str] = mapped_column(String(50))
    votes_for_b: Mapped[int] = mapped_column(Integer)
    total_models: Mapped[int] = mapped_column(Integer)

    # Filled later when the actual round result is known
    actual_winner: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    was_correct: Mapped[Optional[bool]] = mapped_column(Boolean, nullable=True)

    def __repr__(self) -> str:
        return (
            f"<Prediction id={self.id} winner={self.predicted_winner} "
            f"conf={self.confidence:.1f}% correct={self.was_correct}>"
        )


class Round(Base):
    """Historical game round data imported from combined_data.csv."""

    __tablename__ = "rounds"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    round_id: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    played_at: Mapped[datetime] = mapped_column(DateTime, index=True)
    winner: Mapped[str] = mapped_column(String(20))
    formatted_time: Mapped[str] = mapped_column(String(30))
