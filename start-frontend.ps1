## ================================================================
## TechPunkStore - Script Khoi Dong Frontend React
## Chay script nay sau khi da bat tat ca Backend services
## ================================================================

$FRONTEND_DIR = "z:\TechPunkStore\techpunk-store"

Write-Host "============================================================" -ForegroundColor Magenta
Write-Host "  TechPunkStore - Khoi dong Frontend React (Vite)" -ForegroundColor Magenta
Write-Host "============================================================" -ForegroundColor Magenta
Write-Host ""

if (!(Test-Path $FRONTEND_DIR)) {
    Write-Host "[LOI] Khong tim thay thu muc frontend: $FRONTEND_DIR" -ForegroundColor Red
    exit 1
}

Write-Host "[INFO] Dang kiem tra node_modules..." -ForegroundColor Yellow
if (!(Test-Path "$FRONTEND_DIR\node_modules")) {
    Write-Host "[INFO] Chua co node_modules, dang chay npm install..." -ForegroundColor Yellow
    Set-Location $FRONTEND_DIR
    npm install
}

Write-Host "[STARTING] Khoi dong Vite dev server..." -ForegroundColor Green
Start-Process powershell -ArgumentList `
    "-NoExit", `
    "-Command", `
    "Set-Location '$FRONTEND_DIR'; Write-Host '>>> TechPunkStore FRONTEND <<<' -ForegroundColor Magenta; npm run dev" `
    -WindowStyle Normal

Write-Host ""
Write-Host "Frontend dang khoi dong tai: http://localhost:5173" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Magenta
