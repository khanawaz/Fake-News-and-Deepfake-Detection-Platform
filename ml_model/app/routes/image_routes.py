from fastapi import APIRouter, File, HTTPException, UploadFile

from app.schemas.image_schema import ImagePredictionResponse
from app.services.image_service import predict_deepfake

router = APIRouter()


@router.post("/image", response_model=ImagePredictionResponse)
async def predict_image(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image uploads are supported.")

    return predict_deepfake(await file.read())
