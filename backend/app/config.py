# app/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+psycopg2://user:password@db:5432/fashion_app"
    SECRET_KEY: str = "YOUR_SUPER_SECRET_KEY_FOR_JWT" # TODO: Use a strong, random key
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REDIS_BROKER_URL: str = "redis://redis:6379/0"
    REDIS_BACKEND_URL: str = "redis://redis:6379/1"
    FAISS_INDEX_PATH: str = "faiss_index/design_embeddings.faiss" # Path to FAISS index file

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()