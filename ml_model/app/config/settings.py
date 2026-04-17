import os

from pydantic_settings import BaseSettings, SettingsConfigDict


SERVICE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    APP_NAME: str = "Fake News & Deepfake Detection ML Service"
    ML_PORT: int = 8000
    CORS_ORIGINS: list[str] = ["*"]
    MODEL_DIR: str = os.path.join(SERVICE_DIR, "saved_model")
    DEEPFAKE_MODEL_DIR: str = os.path.join(SERVICE_DIR, "saved_model", "deepfake")
    TRAINING_DIR: str = os.path.join(SERVICE_DIR, "training_artifacts")
    DATASET_ROOT: str = os.path.join(SERVICE_DIR, "datasets")
    TEXT_DATASET_PATH: str = os.path.join(SERVICE_DIR, "datasets", "fake_news_dataset.csv")
    IMAGE_DATASET_DIR: str = os.path.join(SERVICE_DIR, "datasets", "deepfake")
    MAX_LENGTH: int = 256
    IMAGE_SIZE: int = 224
    BERT_MODEL_NAME: str = "bert-base-uncased"
    IMAGE_MODEL_NAME: str = "efficientnet-b0"


settings = Settings()
