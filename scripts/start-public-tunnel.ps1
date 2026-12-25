# Module Khởi chạy, giao diện chung và kiểm thử · Cấu hình và vận hành. start-public-tunnel.ps1 · F01256 · docs/modules/M04.md.
# Thực thi tác vụ chạy local hoặc kiểm tra tích hợp cho «start-public-tunnel».
# Điểm đọc đầu tiên gồm «Confirm-ViewingPage».
param(
    [ValidateRange(1, 65535)][int]$FrontendPort = 5173
)

$ErrorActionPreference = 'Stop'
$projectDirectory = Split-Path -Parent $PSScriptRoot
$frontendOrigin = "http://127.0.0.1:$FrontendPort"
$frontendEnvPath = Join-Path $projectDirectory 'frontend/.env.local'
$cloudflared = (Get-Command cloudflared.exe -ErrorAction Stop).Source

# The QR must open the React app. Exposing Spring directly returns JSON/401 for /viewing/...
# Thao tác «Confirm-ViewingPage» của start-public-tunnel.ps1 dùng «Invoke-WebRequest».
function Confirm-ViewingPage([string]$Origin) {
    $response = Invoke-WebRequest -Uri "$Origin/viewing/1" -TimeoutSec 10
    if ($response.Headers['Content-Type'] -notmatch 'text/html' -or
        $response.Content -notmatch '<div\s+id="root"') {
        throw "Not a NestHub frontend: $Origin/viewing/1. Start Vite with its /api proxy first."
    }
}

Confirm-ViewingPage $frontendOrigin
$logDirectory = Join-Path $projectDirectory '.local/public-tunnel'
New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null
$runId = [guid]::NewGuid().ToString('N')
$stdoutPath = Join-Path $logDirectory "$runId.stdout.log"
$stderrPath = Join-Path $logDirectory "$runId.stderr.log"
$tunnel = Start-Process -FilePath $cloudflared -ArgumentList @('tunnel', '--url', $frontendOrigin) `
    -WindowStyle Hidden -PassThru -RedirectStandardOutput $stdoutPath -RedirectStandardError $stderrPath

try {
    $deadline = [DateTime]::UtcNow.AddSeconds(45)
    $publicOrigin = $null
    while ([DateTime]::UtcNow -lt $deadline) {
        $tunnel.Refresh()
        if ($tunnel.HasExited) { throw "cloudflared exited. See $stderrPath" }
        $output = (Get-Content -LiteralPath $stderrPath -Raw -ErrorAction SilentlyContinue)
        $urlMatch = [regex]::Match([string]$output, 'https://[a-z0-9-]+\.trycloudflare\.com')
        if ($urlMatch.Success) { $publicOrigin = $urlMatch.Value; break }
        Start-Sleep -Milliseconds 500
    }
    if (-not $publicOrigin) { throw "Cloudflare did not return a public URL. See $stderrPath" }

    # Cloudflare may print the URL before the edge is ready. Verify HTML before publishing it.
    $ready = $false
    for ($attempt = 0; $attempt -lt 6; $attempt++) {
        try { Confirm-ViewingPage $publicOrigin; $ready = $true; break }
        catch { if ($attempt -eq 5) { throw }; Start-Sleep -Seconds 2 }
    }
    if (-not $ready) { throw 'The public viewing page is not ready.' }

    $envText = if (Test-Path -LiteralPath $frontendEnvPath) { [IO.File]::ReadAllText($frontendEnvPath) } else { '' }
    $setting = "VITE_PUBLIC_BASE_URL=$publicOrigin"
    if ($envText -match '(?m)^VITE_PUBLIC_BASE_URL=') {
        $envText = [regex]::Replace($envText, '(?m)^VITE_PUBLIC_BASE_URL=[^\r\n]*', $setting)
    } else {
        $envText = $envText.TrimEnd() + "`r`n$setting`r`n"
    }
    [IO.File]::WriteAllText($frontendEnvPath, $envText, [Text.UTF8Encoding]::new($false))
    [pscustomobject]@{ Pid = $tunnel.Id; Url = $publicOrigin; Target = $frontendOrigin } |
        ConvertTo-Json | Set-Content -LiteralPath (Join-Path $logDirectory "$runId.json") -Encoding UTF8

    Write-Host "Frontend tunnel: $publicOrigin"
    Write-Host "Target: $frontendOrigin | PID: $($tunnel.Id)"
    Write-Host 'Updated frontend/.env.local. Vite reloads the setting automatically; recreate the room QR.'
    Write-Host 'Existing tunnels and backend webhook configuration were left running.'
    Write-Host 'If moving SePay webhooks to this origin, also set NESTHUB_PUBLIC_BASE_URL and reconfigure SePay.'
} catch {
    # Only stop the tunnel started by this invocation, never another user's tunnel.
    if (-not $tunnel.HasExited) { $tunnel.Kill() }
    throw
}
