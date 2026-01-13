param(
    [Parameter(Position=0)]
    [ValidateSet("start", "dev", "install", "test", "build", "help")]
    [string]$Command = "start",
    
    [Parameter(Position=1)]
    [ValidateSet("all", "frontend", "backend", "f", "b")]
    [string]$Target = "all"
)

$ErrorActionPreference = "Stop"

$ROOT_DIR = $PSScriptRoot
$FRONTEND_DIR = Join-Path $ROOT_DIR "frontend"
$BACKEND_DIR = Join-Path $ROOT_DIR "backend"

function Write-Header {
    param([string]$Text)
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  $Text" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
}

function Write-Step {
    param([string]$Text)
    Write-Host "[*] $Text" -ForegroundColor Yellow
}

function Write-Success {
    param([string]$Text)
    Write-Host "[OK] $Text" -ForegroundColor Green
}

function Write-Error {
    param([string]$Text)
    Write-Host "[ERROR] $Text" -ForegroundColor Red
}

function Install-Dependencies {
    param([string]$Dir, [string]$Name)
    Write-Step "Instalando dependencias de $Name..."
    Push-Location $Dir
    try {
        npm install
        Write-Success "$Name - Dependencias instaladas"
    } finally {
        Pop-Location
    }
}

function Start-Service {
    param([string]$Dir, [string]$Name, [string]$Script)
    Write-Step "Iniciando $Name..."
    Push-Location $Dir
    try {
        Start-Process -FilePath "npm" -ArgumentList "run", $Script -NoNewWindow
        Write-Success "$Name iniciado"
    } finally {
        Pop-Location
    }
}

function Run-Tests {
    param([string]$Dir, [string]$Name)
    Write-Step "Ejecutando tests de $Name..."
    Push-Location $Dir
    try {
        npm run test
    } finally {
        Pop-Location
    }
}

function Build-Project {
    param([string]$Dir, [string]$Name)
    Write-Step "Construyendo $Name..."
    Push-Location $Dir
    try {
        npm run build
        Write-Success "$Name construido"
    } finally {
        Pop-Location
    }
}

function Show-Help {
    Write-Header "Sticky Notes CLI"
    Write-Host "Uso: .\cli.ps1 <comando> [target]" -ForegroundColor White
    Write-Host ""
    Write-Host "Comandos:" -ForegroundColor Yellow
    Write-Host "  start     Inicia frontend y backend en modo desarrollo"
    Write-Host "  dev       Alias de start"
    Write-Host "  install   Instala dependencias"
    Write-Host "  test      Ejecuta tests"
    Write-Host "  build     Construye para produccion"
    Write-Host "  help      Muestra esta ayuda"
    Write-Host ""
    Write-Host "Targets:" -ForegroundColor Yellow
    Write-Host "  all       Ambos (frontend y backend) [default]"
    Write-Host "  frontend  Solo frontend (alias: f)"
    Write-Host "  backend   Solo backend (alias: b)"
    Write-Host ""
    Write-Host "Ejemplos:" -ForegroundColor Yellow
    Write-Host "  .\cli.ps1 start           # Inicia todo"
    Write-Host "  .\cli.ps1 install all     # Instala dependencias"
    Write-Host "  .\cli.ps1 test frontend   # Tests del frontend"
    Write-Host "  .\cli.ps1 build b         # Construye backend"
    Write-Host ""
}

$NormalizedTarget = switch ($Target) {
    "f" { "frontend" }
    "b" { "backend" }
    default { $Target }
}

switch ($Command) {
    "help" {
        Show-Help
    }
    
    "install" {
        Write-Header "Instalando Dependencias"
        if ($NormalizedTarget -eq "all" -or $NormalizedTarget -eq "backend") {
            Install-Dependencies -Dir $BACKEND_DIR -Name "Backend"
        }
        if ($NormalizedTarget -eq "all" -or $NormalizedTarget -eq "frontend") {
            Install-Dependencies -Dir $FRONTEND_DIR -Name "Frontend"
        }
        Write-Success "Instalacion completada"
    }
    
    { $_ -in "start", "dev" } {
        Write-Header "Iniciando Proyecto"
        
        if ($NormalizedTarget -eq "all" -or $NormalizedTarget -eq "backend") {
            Write-Step "Iniciando Backend en puerto 3000..."
            Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$BACKEND_DIR'; npm run start:dev"
        }
        
        if ($NormalizedTarget -eq "all" -or $NormalizedTarget -eq "frontend") {
            Start-Sleep -Seconds 2
            Write-Step "Iniciando Frontend en puerto 5173..."
            Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$FRONTEND_DIR'; npm run dev"
        }
        
        Write-Host ""
        Write-Success "Servicios iniciados"
        Write-Host ""
        Write-Host "URLs:" -ForegroundColor Yellow
        if ($NormalizedTarget -eq "all" -or $NormalizedTarget -eq "frontend") {
            Write-Host "  Frontend: http://localhost:5173" -ForegroundColor White
        }
        if ($NormalizedTarget -eq "all" -or $NormalizedTarget -eq "backend") {
            Write-Host "  Backend:  http://localhost:3000/api/v1" -ForegroundColor White
        }
        Write-Host ""
        Write-Host "Presiona Enter para cerrar esta ventana..." -ForegroundColor Gray
        Read-Host
    }
    
    "test" {
        Write-Header "Ejecutando Tests"
        if ($NormalizedTarget -eq "all" -or $NormalizedTarget -eq "backend") {
            Run-Tests -Dir $BACKEND_DIR -Name "Backend"
        }
        if ($NormalizedTarget -eq "all" -or $NormalizedTarget -eq "frontend") {
            Run-Tests -Dir $FRONTEND_DIR -Name "Frontend"
        }
    }
    
    "build" {
        Write-Header "Construyendo Proyecto"
        if ($NormalizedTarget -eq "all" -or $NormalizedTarget -eq "backend") {
            Build-Project -Dir $BACKEND_DIR -Name "Backend"
        }
        if ($NormalizedTarget -eq "all" -or $NormalizedTarget -eq "frontend") {
            Build-Project -Dir $FRONTEND_DIR -Name "Frontend"
        }
        Write-Success "Build completado"
    }
}
