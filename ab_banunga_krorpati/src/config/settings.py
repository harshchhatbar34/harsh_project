import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "Casino Winner Predictor"
    ENV: str = "development"
    LOG_LEVEL: str = "INFO"

    # Server
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./casino_predictor.db"

    # Paths
    DATA_PATH: str = "./combined_data.csv"
    MODEL_DIR: str = "./models"

    # Frontend
    FRONTEND_API_URL: str = "http://localhost:9000"

    model_config = {
        "env_file": os.path.join(os.path.dirname(__file__), "..", "..", ".env"),
        "case_sensitive": True,
    }


settings = Settings()
