# Module Thanh toán, hóa đơn và đặt cọc · Cấu hình và vận hành. billing-test-data.ps1 · F01245 · docs/modules/M02.md.
# Thực thi tác vụ chạy local hoặc kiểm tra tích hợp cho hóa đơn và công nợ.
<#
.SYNOPSIS
  NestHub Safe Local/Development Billing Business Data Reset & Comprehensive Seeding CLI.

.EXAMPLE
  .\scripts\billing-test-data.ps1 -Mode DRY_RUN
  .\scripts\billing-test-data.ps1 -Mode RESET_AND_SEED
  .\scripts\billing-test-data.ps1 -Mode RESET_AND_SEED -ReferenceDate 2026-11-29
  .\scripts\billing-test-data.ps1 -Mode SEED_ONLY
  .\scripts\billing-test-data.ps1 -Mode VERIFY_DATA
#>
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('DRY_RUN', 'RESET_ONLY', 'SEED_ONLY', 'RESET_AND_SEED', 'VERIFY_DATA')]
    [string]$Mode,

    [string]$ReferenceDate = '',
    [string]$ReportFile = '',
    [switch]$SkipBackup
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
Push-Location $projectRoot

try {
    # 1. Read local database password from gitignored config/mysql-local.properties if not set in env
    $dbPassword = $env:DB_PASSWORD
    $localCfg = Join-Path $projectRoot 'config\mysql-local.properties'
    if ([string]::IsNullOrWhiteSpace($dbPassword) -and (Test-Path $localCfg)) {
        $match = Select-String -Path $localCfg -Pattern '^\s*DB_PASSWORD=(.*)$' | Select-Object -First 1
        if ($match) { $dbPassword = $match.Matches[0].Groups[1].Value.Trim() }
    }

    # 2. Automatic verified mysqldump backup before any destructive mode (RESET_ONLY / RESET_AND_SEED)
    if (($Mode -eq 'RESET_ONLY' -or $Mode -eq 'RESET_AND_SEED') -and -not $SkipBackup) {
        $mysqldump = 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqldump.exe'
        if (-not (Test-Path $mysqldump)) {
            $cmd = Get-Command mysqldump -ErrorAction SilentlyContinue
            if ($cmd) { $mysqldump = $cmd.Source }
        }
        if (-not (Test-Path $mysqldump)) {
            throw "Không tìm thấy mysqldump. Dừng thao tác reset để bảo vệ dữ liệu!"
        }
        $backupDir = Join-Path $projectRoot 'backups'
        New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
        $ts = Get-Date -Format 'yyyyMMdd_HHmmss'
        $backupPath = Join-Path $backupDir "hlrcs_backup_$ts.sql"

        $prevPwd = $env:MYSQL_PWD
        try {
            $env:MYSQL_PWD = $dbPassword
            & $mysqldump -h 127.0.0.1 -P 3306 -u root --single-transaction --routines --triggers --databases hlrcs --result-file="$backupPath"
            if ($LASTEXITCODE -ne 0 -or -not (Test-Path $backupPath) -or (Get-Item $backupPath).Length -lt 1024) {
                throw "Sao lưu database thất bại hoặc file backup không hợp lệ. Dừng reset!"
            }
            Write-Host "[BACKUP OK] $backupPath ($((Get-Item $backupPath).Length) bytes)" -ForegroundColor Green
        } finally {
            $env:MYSQL_PWD = $prevPwd
        }
    }

    # 3. Build command-line args for Spring Boot (web server & scheduled jobs disabled while seeding!)
    $runArgs = @(
        "--spring.main.web-application-type=none",
        "--app.verification.auto-assignment.enabled=false",
        "--app.vietqr.banks-sync-enabled=false",
        "--community.ai.mode=OFF",
        "--app.seed.billing.mode=$Mode",
        "--app.seed.billing.exit-after-run=true"
    )
    if (-not [string]::IsNullOrWhiteSpace($ReferenceDate)) {
        $runArgs += "--app.seed.billing.reference-date=$ReferenceDate"
    }
    if (-not [string]::IsNullOrWhiteSpace($ReportFile)) {
        $runArgs += "--app.seed.billing.report-file=$ReportFile"
    }

    $argString = $runArgs -join ' '
    Write-Host "[RUNNING] BillingTestDataRunner ($Mode)..." -ForegroundColor Cyan
    & .\mvnw.cmd -q spring-boot:run "-Dspring-boot.run.arguments=$argString"
    if ($LASTEXITCODE -ne 0) {
        throw "BillingTestDataRunner kết thúc với mã lỗi $LASTEXITCODE"
    }
} finally {
    Pop-Location
}
