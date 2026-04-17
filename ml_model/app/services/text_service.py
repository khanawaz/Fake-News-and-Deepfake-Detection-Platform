import torch

from app.models.bert_model import bert_predictor
from app.schemas.text_schema import PredictionProbabilities, TextPredictionResponse
from app.utils.text_utils import clean_text
from app.config.settings import settings


def predict_fake_news(text: str) -> TextPredictionResponse:
    if not bert_predictor.is_loaded():
        return TextPredictionResponse(
            prediction="UNKNOWN",
            confidence=0.0,
            model=bert_predictor.get_model_name(),
            probabilities=PredictionProbabilities(fake=0.0, real=0.0),
            error="Model not loaded. Please verify the saved model directory.",
        )

    cleaned = clean_text(text)
    if len(cleaned) < 5:
        return TextPredictionResponse(
            prediction="UNKNOWN",
            confidence=0.0,
            model=bert_predictor.get_model_name(),
            probabilities=PredictionProbabilities(fake=0.0, real=0.0),
            error="Input text is too short or empty after cleaning.",
        )

    try:
        inputs = bert_predictor.get_tokenizer()(
            cleaned,
            return_tensors="pt",
            padding=True,
            truncation=True,
            max_length=settings.MAX_LENGTH,
        )
        with torch.no_grad():
            outputs = bert_predictor.get_model()(**inputs)
            probabilities = torch.softmax(outputs.logits, dim=1).squeeze().tolist()
            prediction_idx = torch.argmax(outputs.logits, dim=1).item()

        label = "REAL" if prediction_idx == 0 else "FAKE"
        return TextPredictionResponse(
            prediction=label,
            confidence=round(float(probabilities[prediction_idx]), 4),
            model=bert_predictor.get_model_name(),
            probabilities=PredictionProbabilities(
                real=round(float(probabilities[0]), 4),
                fake=round(float(probabilities[1]), 4),
            ),
        )
    except Exception as exc:
        return TextPredictionResponse(
            prediction="ERROR",
            confidence=0.0,
            model=bert_predictor.get_model_name(),
            probabilities=PredictionProbabilities(fake=0.0, real=0.0),
            error=f"Prediction failed: {exc}",
        )
