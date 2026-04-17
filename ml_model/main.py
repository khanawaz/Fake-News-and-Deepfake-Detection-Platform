from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config.settings import settings
from app.models.bert_model import bert_predictor
from app.models.efficientnet_model import deepfake_predictor
from app.routes.image_routes import router as image_router
from app.routes.text_routes import router as text_router


@asynccontextmanager
async def lifespan(_: FastAPI):
    print("Loading ML models...")
    bert_predictor.load()
    deepfake_predictor.load()
    print("ML models ready.")
    yield
    print("ML service shutting down.")


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(text_router, prefix="/predict", tags=["fake-news"])
app.include_router(image_router, prefix="/predict", tags=["deepfake"])


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "ml-model",
        "bert_loaded": bert_predictor.is_loaded(),
        "bert_status": bert_predictor.get_status(),
        "deepfake_loaded": deepfake_predictor.is_loaded(),
        "deepfake_status": deepfake_predictor.get_status(),
        "deepfake_trained": deepfake_predictor.is_trained(),
        "bert_model_dir": settings.MODEL_DIR,
        "deepfake_model_dir": settings.DEEPFAKE_MODEL_DIR,
    }
