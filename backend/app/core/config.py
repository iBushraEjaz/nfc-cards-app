from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 8   # 8 hours

    UPLOAD_DIR: str = "uploads"
    MAX_IMAGE_SIZE_KB: int = 500
    IMAGE_MAX_DIMENSION: int = 800

    class Config:
        env_file = ".env"


settings = Settings()
