from pydantic_settings import BaseSettings, SettingsConfigDict
from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    PROJECT_NAME: str = "Power Monitoring System"
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    TELEMETRY_SERVICE_URL: str = ""
    FRONTEND_URL: str = "http://localhost:3000"
    RABBITMQ_URL: str = "amqp://guest:guest@rabbitmq:5672/"
    TELEMETRY_EXCHANGE: str = "telemetry_events"
    LOGGING_SERVICE_URL: str = "http://logging:8002/api/v1"
    INTERNAL_API_KEY: str = ""
    CORS_ORIGINS: str = "*"
    ENABLE_DOCS: bool = False
    STORED_READINGS_ARE_CURRENT: bool = True
    RATE_LIMIT_STORAGE_URI: str = "memory://"
    model_config = SettingsConfigDict(
        env_file=os.path.join(BASE_DIR, ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
