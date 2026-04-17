from typing import Optional

from pydantic import BaseModel, Field


class TextRequest(BaseModel):
    text: str = Field(..., min_length=5, description="News article or headline text.")


class PredictionProbabilities(BaseModel):
    fake: float
    real: float


class TextPredictionResponse(BaseModel):
    prediction: str
    confidence: float
    model: str
    probabilities: PredictionProbabilities
    error: Optional[str] = None
