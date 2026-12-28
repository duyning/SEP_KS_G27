# Only the local MySQL database hlrcs on 127.0.0.1:3306. Existing listings are left unchanged.
$ErrorActionPreference = 'Stop'
$driver = Get-ChildItem -Path "$HOME/.m2/repository/com/mysql/mysql-connector-j" -Recurse -Filter 'mysql-connector-j-*.jar' |
    Where-Object { $_.Name -match '^mysql-connector-j-[\d.]+\.jar$' } |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (-not $driver) { throw 'MySQL Connector/J is missing. Build the backend first.' }
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    & java '-Dfile.encoding=UTF-8' -cp $driver.FullName scripts/SeedMarketplaceDemo.java
    if ($LASTEXITCODE -ne 0) { throw 'Could not create the local marketplace fixtures.' }
} finally {
    Pop-Location
}
