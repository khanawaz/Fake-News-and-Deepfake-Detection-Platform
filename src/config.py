
import os

class Config:
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    DATA_DIR = os.path.join(BASE_DIR, '..', 'data')
    MODEL_DIR = os.path.join(BASE_DIR, '..', 'saved_model')
    MODEL_OUTPUT_DIR = os.path.join(BASE_DIR, '..', 'model_output')
    UPLOAD_DIR = os.path.join(BASE_DIR, '..', 'uploads')
    
    # Dataset configurations
    FAKE_NEWS_DATASET = os.path.join(DATA_DIR, 'fake_news_dataset.csv')
    
    # --- Text Model Training Parameters ---
    TRAIN_BATCH_SIZE = 8
    EVAL_BATCH_SIZE = 8
    LEARNING_RATE = 2e-5
    NUM_EPOCHS = 3
    MAX_LENGTH = 256
    WARMUP_RATIO = 0.1
    WEIGHT_DECAY = 0.01
    
    # --- Deepfake Model Parameters ---
    DEEPFAKE_MODEL_DIR = os.path.join(BASE_DIR, '..', 'saved_model', 'deepfake')
    IMAGE_SIZE = 224
    
    # Flask settings
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-prod'
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max upload size
