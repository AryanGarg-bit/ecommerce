"""
Config handling. Pydantic v2 moved BaseSettings into the separate
`pydantic-settings` package; support both environments by attempting
to import BaseSettings from pydantic and falling back to pydantic_settings.
"""
from typing import List

try:
    # pydantic v1 or v2 with backwards compatibility
    from pydantic import AnyUrl
    try:
        from pydantic import BaseSettings
    except Exception:
        # pydantic v2 may require pydantic-settings package
        from pydantic_settings import BaseSettings
except Exception:
    # as a last resort, try pydantic_settings for BaseSettings and pydantic for AnyUrl
    from pydantic_settings import BaseSettings
    from pydantic import AnyUrl


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./dev.db"
    SECRET_KEY: str = "change-me"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    ALGORITHM: str = "HS256"
    # allow a comma-separated string in env or a single origin
    BACKEND_CORS_ORIGINS: str = "http://localhost:3000"

    class Config:
        env_file = "../.env"


settings = Settings()
