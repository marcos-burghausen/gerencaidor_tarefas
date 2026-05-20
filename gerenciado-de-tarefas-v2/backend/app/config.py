import os
from typing import Optional


class Settings:
    DATABASE_URL: Optional[str] = os.getenv("DATABASE_URL", "postgresql://th_user:th_pass@db:5432/th_db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "change-me")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
    ENV: str = os.getenv("ENV", "development")


settings = Settings()
