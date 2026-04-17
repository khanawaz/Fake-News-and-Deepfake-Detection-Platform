import torch

from app.models.efficientnet_model import deepfake_predictor
from app.schemas.image_schema import ImagePredictionResponse, ImageProbabilities
from app.utils.image_utils import load_image_tensor


def predict_deepfake(image_bytes: bytes) -> ImagePredictionResponse:
    if not deepfake_predictor.is_loaded():
        return ImagePredictionResponse(
            prediction="UNKNOWN",
            confidence=0.0,
            model=deepfake_predictor.get_model_name(),
            probabilities=ImageProbabilities(real=0.0, fake=0.0),
            status=deepfake_predictor.get_status(),
            weightsPath=deepfake_predictor.get_weights_path(),
            error="Deepfake model not loaded.",
        )

    if not deepfake_predictor.is_trained():
        return ImagePredictionResponse(
            prediction="UNKNOWN",
            confidence=0.0,
            model=deepfake_predictor.get_model_name(),
            probabilities=ImageProbabilities(real=0.0, fake=0.0),
            status=deepfake_predictor.get_status(),
            weightsPath=deepfake_predictor.get_weights_path(),
            error="Deepfake model weights are missing. Restore the dataset and train the image model before using this endpoint.",
        )

    try:
        input_tensor = load_image_tensor(image_bytes)
        with torch.no_grad():
            outputs = deepfake_predictor.get_model()(input_tensor)
            probabilities = torch.softmax(outputs, dim=1).squeeze().tolist()
            prediction_idx = torch.argmax(outputs, dim=1).item()

        label = "REAL" if prediction_idx == 0 else "FAKE"
        return ImagePredictionResponse(
            prediction=label,
            confidence=round(float(probabilities[prediction_idx]), 4),
            model=deepfake_predictor.get_model_name(),
            probabilities=ImageProbabilities(
                real=round(float(probabilities[0]), 4),
                fake=round(float(probabilities[1]), 4),
            ),
            status=deepfake_predictor.get_status(),
            weightsPath=deepfake_predictor.get_weights_path(),
        )
    except Exception as exc:
        return ImagePredictionResponse(
            prediction="ERROR",
            confidence=0.0,
            model=deepfake_predictor.get_model_name(),
            probabilities=ImageProbabilities(real=0.0, fake=0.0),
            status=deepfake_predictor.get_status(),
            weightsPath=deepfake_predictor.get_weights_path(),
            error=f"Image analysis failed: {exc}",
        )
