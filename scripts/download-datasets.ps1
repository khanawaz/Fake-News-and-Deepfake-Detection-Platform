param(
    [string]$KaggleUsername = $env:KAGGLE_USERNAME,
    [string]$KaggleApiToken = $env:KAGGLE_API_TOKEN,
    [string]$TextDataset = "studymart/welfake-dataset-for-fake-news",
    [string]$ImageDataset = "manjilkarki/deepfake-and-real-images"
)

$ErrorActionPreference = "Stop"

if (-not $KaggleUsername) {
    throw "KAGGLE_USERNAME is required."
}

if (-not $KaggleApiToken) {
    throw "KAGGLE_API_TOKEN is required."
}

$env:KAGGLE_USERNAME = $KaggleUsername
$env:KAGGLE_API_TOKEN = $KaggleApiToken
$env:KAGGLE_KEY = $KaggleApiToken

$repoRoot = Split-Path -Parent $PSScriptRoot
$datasetRoot = Join-Path $repoRoot "ml_model\datasets"
$rawRoot = Join-Path $datasetRoot "raw"

New-Item -ItemType Directory -Force $datasetRoot | Out-Null
New-Item -ItemType Directory -Force $rawRoot | Out-Null

Write-Host "Downloading Kaggle text dataset..."
kaggle datasets download -d $TextDataset -p (Join-Path $rawRoot "text") --unzip

Write-Host "Downloading Kaggle image dataset..."
kaggle datasets download -d $ImageDataset -p (Join-Path $rawRoot "image") --unzip

Write-Host "Normalizing datasets..."
Set-Location (Join-Path $repoRoot "ml_model")
$env:PYTHONPATH = (Get-Location).Path
python trainers/prepare_datasets.py

Write-Host "Datasets downloaded and prepared."
