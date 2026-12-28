# Module Khởi chạy, giao diện chung và kiểm thử · Cấu hình và vận hành. run-h2-baseline.ps1 · F01248 · docs/modules/M04.md.
# Thực thi tác vụ chạy local hoặc kiểm tra tích hợp cho «run-h2-baseline».
param([string]$Output='docs/performance/query-after-local.json')
$ErrorActionPreference='Stop'
$repoRoot=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
Push-Location -LiteralPath $repoRoot
try {
    # Run Maven test-compile/test first so the classpath report and target/classes exist.
    $report=Get-ChildItem -LiteralPath 'target/surefire-reports' -Filter 'TEST-*.xml' | Select-Object -First 1
    if(-not $report){throw 'Run backend tests first; no Surefire classpath report was found.'}
    [xml]$reportXml=[IO.File]::ReadAllText($report.FullName)
    $classPath=($reportXml.testsuite.properties.property | Where-Object {$_.name -eq 'java.class.path'}).value
    if(-not $classPath){throw 'Surefire report does not contain java.class.path.'}
    $argsFile=Join-Path $repoRoot '.local/realtime-probe.args'
    New-Item -ItemType Directory -Path (Split-Path $argsFile) -Force | Out-Null
    [IO.File]::WriteAllLines($argsFile,@('-cp',('"'+$classPath.Replace('\','/')+'"'),'scripts/performance/RealtimeQueryProbe.java'))
    $javaExe=if($env:JAVA_HOME){Join-Path $env:JAVA_HOME 'bin/java.exe'}else{'java'}
    & $javaExe "-Dprobe.output=$Output" "@$argsFile"
    if($LASTEXITCODE -ne 0){throw "H2 probe exited with $LASTEXITCODE"}
} finally {Pop-Location}
