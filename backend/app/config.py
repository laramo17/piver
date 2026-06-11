from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://piver:piverpassword@db:5432/piver_events"
    allowed_origins: str = "http://localhost:5173,http://localhost:3000"

    @property
    def origins_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",")]

    class Config:
        env_file = ".env"


settings = Settings()
