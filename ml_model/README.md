# ML Service

FastAPI inference service for fake news and deepfake detection.

## Stack

- FastAPI
- Transformers + PyTorch for BERT text inference
- Torchvision EfficientNet for image inference

## Main Features

- `POST /predict/text` for fake news classification
- `POST /predict/image` for deepfake image classification
- `GET /health` service health endpoint
- Startup model loading with shared singleton predictors

## Environment

Copy `.env.example` to `.env` if needed and configure model paths.

Example:

```env
ML_PORT=8000
MODEL_DIR=./saved_model
DEEPFAKE_MODEL_DIR=./saved_model/deepfake
```

Training also expects these dataset locations:

```env
TEXT_DATASET_PATH=./datasets/fake_news_dataset.csv
IMAGE_DATASET_DIR=./datasets/deepfake
```

Expected image dataset layout:

```text
datasets/deepfake/
├── real/
└── fake/
```

## Run Locally

```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Resumable Training

Dataset download and normalization from Kaggle:

```powershell
$env:KAGGLE_USERNAME="nawazkhan76"
$env:KAGGLE_API_TOKEN="your-token"
powershell -ExecutionPolicy Bypass -File ..\scripts\download-datasets.ps1
```

Text model training:

```bash
powershell -ExecutionPolicy Bypass -File ..\scripts\train-text.ps1
```

Image model training:

```bash
powershell -ExecutionPolicy Bypass -File ..\scripts\train-image.ps1
```

Both trainers save progress under `training_artifacts/` so interruptions can resume from the last checkpoint instead of starting over.

## Key Paths

- `main.py` FastAPI entrypoint
- `app/models/` model loaders
- `app/services/` inference logic
- `app/routes/` API endpoints
- `app/schemas/` request/response contracts
