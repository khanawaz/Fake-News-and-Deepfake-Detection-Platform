from fastapi import APIRouter

from app.schemas.text_schema import TextPredictionResponse, TextRequest
from app.services.text_service import predict_fake_news

router = APIRouter()


@router.post("/text", response_model=TextPredictionResponse)
async def predict_text(request: TextRequest):
    return predict_fake_news(request.text)
