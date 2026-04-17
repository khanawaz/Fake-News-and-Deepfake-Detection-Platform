$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location "$repoRoot\ml_model"
$env:PYTHONPATH = (Get-Location).Path
$env:PYTHONUNBUFFERED = "1"
$env:HF_DATASETS_DISABLE_PROGRESS_BARS = "1"
$env:TRANSFORMERS_NO_ADVISORY_WARNINGS = "1"
$cpuCount = [Environment]::ProcessorCount
$env:OMP_NUM_THREADS = "$cpuCount"
$env:MKL_NUM_THREADS = "$cpuCount"
$env:NUMEXPR_NUM_THREADS = "$cpuCount"
Write-Host "CPU threads configured: $cpuCount"

Write-Host "Training fake news model..."
& python trainers/text_trainer.py 2>&1 | ForEach-Object { $_.ToString() }
if ($LASTEXITCODE -ne 0) {
    throw "Text training failed with exit code $LASTEXITCODE"
}

Write-Host "Training deepfake image model..."
& python trainers/image_trainer.py 2>&1 | ForEach-Object { $_.ToString() }
if ($LASTEXITCODE -ne 0) {
    throw "Image training failed with exit code $LASTEXITCODE"
}

Write-Host "All training jobs completed."
