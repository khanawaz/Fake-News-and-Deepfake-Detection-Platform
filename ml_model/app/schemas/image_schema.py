from typing import Optional

from pydantic import BaseModel


class ImageProbabilities(BaseModel):
    real: float
    fake: float


class ImagePredictionResponse(BaseModel):
    prediction: str
    confidence: float
    model: str
    probabilities: ImageProbabilities
    status: Optional[str] = None
    weightsPath: Optional[str] = None
    error: Optional[str] = None
