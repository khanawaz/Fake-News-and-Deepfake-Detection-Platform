$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot

Write-Host "Clearing existing app ports..."
& "$PSScriptRoot\kill-ports.ps1"

Write-Host "Starting ML service on port 8000..."
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$repoRoot\ml_model'; python -m uvicorn main:app --reload --port 8000"
)

Write-Host "Starting backend on port 4000..."
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$repoRoot\backend'; npm run dev"
)

Write-Host "Starting frontend on port 3000..."
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$repoRoot\frontend'; npm run dev"
)

Write-Host "All services launched."
