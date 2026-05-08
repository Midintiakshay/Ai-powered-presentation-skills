"""
Core configuration — reads from .env via pydantic-settings.
"""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "PresentationCoach"
    APP_ENV: str = "development"

    # Security
    SECRET_KEY: str = "change-this-to-a-super-secret-key-32chars-min"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # Database
    DATABASE_URL: str = (
        "postgresql+asyncpg://coach_user:coach_pass@localhost:5432/presentation_coach"
    )

    # Fernet encryption key for sensitive fields
    FERNET_KEY: str = ""

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000"]

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
