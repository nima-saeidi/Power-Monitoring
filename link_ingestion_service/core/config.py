from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    RABBITMQ_HOST: str = "rabbitmq"
    RABBITMQ_PORT: int = 5672
    RABBITMQ_USER: str = "guest"
    RABBITMQ_PASSWORD: str = "guest"
    TELEMETRY_EXCHANGE: str = "telemetry_events"

    MAIN_API_URL: str = "http://api:8000"
    INTERNAL_API_KEY: str = ""

    LINK_SOURCE_SYNC_INTERVAL: int = 30
    LINK_POLL_INTERVAL: int = 60
    LINK_MAX_FAILURES: int = 3
    LINK_OFFLINE_RETRY_INTERVAL: int = 300

    LINK_API_URL_TEMPLATE: str = ""
    LINK_API_TOKEN: str = ""
    LINK_API_AUTH_HEADER: str = "Authorization"
    LINK_API_AUTH_SCHEME: str = "Bearer"
    LINK_API_TIMEOUT: float = 10.0
    LINK_API_VERIFY_SSL: bool = True

    @property
    def RABBITMQ_URL(self) -> str:
        return f"amqp://{self.RABBITMQ_USER}:{self.RABBITMQ_PASSWORD}@{self.RABBITMQ_HOST}:{self.RABBITMQ_PORT}/"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()
