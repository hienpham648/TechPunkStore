## ================================================================
## TechPunkStore - Script Khoi Dong Toan Bo Microservices Backend
## Chay: Right-click -> "Run with PowerShell"
##       hoac mo PowerShell va goi: .\start-all-services.ps1
## ================================================================

# --- CAU HINH ---
$ROOT = "z:\TechPunkStore"

# Java 17 (Temurin) duoc cai san - su dung cho tat ca services
$JAVA_HOME_17 = "C:\Program Files\Eclipse Adoptium\jdk-17.0.17.10-hotspot"
$env:JAVA_HOME = $JAVA_HOME_17
$env:PATH = "$JAVA_HOME_17\bin;" + $env:PATH

$envFile = Join-Path $ROOT ".env"
if (Test-Path $envFile) {
    Write-Host "  [ENV] Dang nap bien moi truong tu .env..." -ForegroundColor Yellow
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if (!$line -or $line.StartsWith("#") -or !$line.Contains("=")) { return }
        $parts = $line.Split("=", 2)
        $name = $parts[0].Trim()
        $value = $parts[1].Trim().Trim('"').Trim("'")
        [Environment]::SetEnvironmentVariable($name, $value, "Process")
    }
}

# AuthService va ProjectService co mvnw rieng
# Cac service con lai dung mvnw cua AuthService de chay (vi cung cau hinh tuong tu)
$MVNW_FALLBACK = "$ROOT\AuthService\mvnw.cmd"

$services = @(
    @{ Name = "AuthService";    Port = 8081; Dir = "$ROOT\AuthService" },
    @{ Name = "ProjectService"; Port = 8082; Dir = "$ROOT\ProjectService" },
    @{ Name = "OrderService";   Port = 8083; Dir = "$ROOT\OrderService" },
    @{ Name = "PaymentService"; Port = 8084; Dir = "$ROOT\PaymentService" },
    @{ Name = "AIService";      Port = 8085; Dir = "$ROOT\AIService" },
    @{ Name = "ChatService";    Port = 8086; Dir = "$ROOT\ChatService" },
    @{ Name = "GatewayService"; Port = 8080; Dir = "$ROOT\GatewayService" }
)

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  TechPunkStore - Khoi dong Backend Microservices" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  Java: $((& "$JAVA_HOME_17\bin\java.exe" -version 2>&1)[0])" -ForegroundColor DarkGray
Write-Host ""

Write-Host "  [INIT] Kiem tra va khoi dong Redis & RabbitMQ qua Docker..." -ForegroundColor Yellow
$redisRunning = docker ps -q -f name=redis-techpunk
if (!$redisRunning) {
    Write-Host "  [INIT] Dang khoi dong Redis..." -ForegroundColor Yellow
    docker start redis-techpunk 2>$null
    if ($LASTEXITCODE -ne 0) { docker run -d --name redis-techpunk -p 6379:6379 redis }
}

$rabbitRunning = docker ps -q -f name=rabbitmq-techpunk
if (!$rabbitRunning) {
    Write-Host "  [INIT] Dang khoi dong RabbitMQ..." -ForegroundColor Yellow
    docker start rabbitmq-techpunk 2>$null
    if ($LASTEXITCODE -ne 0) { docker run -d --name rabbitmq-techpunk -p 5672:5672 -p 15672:15672 rabbitmq:3-management }
}
Write-Host "  [INIT] Redis & RabbitMQ da san sang!" -ForegroundColor Green
Write-Host ""

foreach ($svc in $services) {
    if (!(Test-Path $svc.Dir)) {
        Write-Host "  [SKIP] Thu muc khong ton tai: $($svc.Name)" -ForegroundColor Red
        continue
    }

    # Xac dinh file mvnw se dung
    $mvnwPath = "$($svc.Dir)\mvnw.cmd"
    if (!(Test-Path $mvnwPath)) {
        # Sao chep mvnw tu AuthService sang neu service chua co
        Copy-Item "$ROOT\AuthService\mvnw.cmd" "$($svc.Dir)\mvnw.cmd" -Force
        Copy-Item "$ROOT\AuthService\mvnw"     "$($svc.Dir)\mvnw"     -Force -ErrorAction SilentlyContinue
        
        $mvnwDir = "$($svc.Dir)\.mvn\wrapper"
        if (!(Test-Path $mvnwDir)) { New-Item -ItemType Directory -Path $mvnwDir -Force | Out-Null }
        Copy-Item "$ROOT\AuthService\.mvn\wrapper\maven-wrapper.properties" "$mvnwDir\maven-wrapper.properties" -Force -ErrorAction SilentlyContinue
        Copy-Item "$ROOT\AuthService\.mvn\wrapper\maven-wrapper.jar"        "$mvnwDir\maven-wrapper.jar"        -Force -ErrorAction SilentlyContinue
        
        Write-Host "  [COPY] mvnw da duoc sao chep sang $($svc.Name)" -ForegroundColor DarkYellow
    }

    Write-Host "  [START] $($svc.Name) (Port $($svc.Port))..." -ForegroundColor Green

    $cmd = "Set-Location '$($svc.Dir)'; `$env:JAVA_HOME='$JAVA_HOME_17'; `$env:PATH='$JAVA_HOME_17\bin;' + `$env:PATH; Write-Host '>>> $($svc.Name) - Port $($svc.Port) <<<' -ForegroundColor Cyan; .\mvnw.cmd spring-boot:run"

    Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd -WindowStyle Normal

    # Doi giua cac service de giam tai khoi dong
    if ($svc.Name -ne "GatewayService") {
        Start-Sleep -Seconds 5
    }
}

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  $($services.Count) cua so Terminal da duoc mo!" -ForegroundColor Green
Write-Host ""
Write-Host "  Hay doi 60-90 giay de tat ca services san sang." -ForegroundColor Yellow
Write-Host "  Kiem tra trang thai tai:" -ForegroundColor White
Write-Host "    Gateway API:   http://localhost:8080/actuator/health" -ForegroundColor Cyan
Write-Host "    Frontend:      http://localhost:5173  (sau khi chay start-frontend.ps1)" -ForegroundColor Cyan
Write-Host "    RabbitMQ UI:   http://localhost:15672  (guest/guest)" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
