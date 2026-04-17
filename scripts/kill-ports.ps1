param(
    [int[]]$Ports = @(3000, 4000, 8000)
)

$ErrorActionPreference = "SilentlyContinue"

foreach ($port in $Ports) {
    $listeners = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue

    if (-not $listeners) {
        Write-Host "Port $port is already free."
        continue
    }

    $processIds = $listeners | Select-Object -ExpandProperty OwningProcess -Unique

    foreach ($processId in $processIds) {
        if ($processId -and $processId -ne 0) {
            Write-Host "Stopping PID $processId on port $port..."
            Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
        }
    }
}

Write-Host "Requested ports cleared: $($Ports -join ', ')"
