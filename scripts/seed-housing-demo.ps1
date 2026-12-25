# Local fixtures only. The current NestHub schema and config/mysql-local.properties must exist.
$ErrorActionPreference = 'Stop'
function Find-HousingJar([string]$Group, [string]$Artifact) {
    $base = Join-Path $HOME ".m2/repository/$Group/$Artifact"
    $file = Get-ChildItem -LiteralPath $base -Filter "$Artifact-*.jar" -Recurse |
        Where-Object { $_.Name -match "^${Artifact}-[0-9.]+\.jar$" } |
        Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if (-not $file) { throw "Missing $Artifact in the local Maven repository." }
    return $file.FullName
}
$driver = Find-HousingJar 'com/mysql' 'mysql-connector-j'
$gson = Find-HousingJar 'com/google/code/gson' 'gson'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    & java '-Dfile.encoding=UTF-8' '-Djava.awt.headless=true' -cp "$driver;$gson" scripts/SeedHousingDemo.java
    if ($LASTEXITCODE -ne 0) { throw 'Could not create housing fixtures.' }
} finally {
    Pop-Location
}
