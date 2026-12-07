@echo off
setlocal
cd /d "%~dp0"
if not defined JAVA_HOME if exist "C:\Program Files\Java\jdk-17\bin\java.exe" set "JAVA_HOME=C:\Program Files\Java\jdk-17"
if defined JAVA_HOME set "PATH=%JAVA_HOME%\bin;%PATH%"
if not exist "%~dp0target" mkdir "%~dp0target"
set "TEMP=%~dp0target"
set "TMP=%TEMP%"
if exist ".local\mysql.ini" (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start-local-mysql.ps1"
    if errorlevel 1 exit /b 1
)
if not exist "config\mysql-local.properties" echo [INFO] No local MySQL override found. Using application.properties and environment variables.
echo [INFO] Starting Web API on 18080 and Vite on 5173. Use the existing web session if it is already running.
call "%~dp0mvnw.cmd" spring-boot:run "-Dspring-boot.run.jvmArguments=-Dhlrcs.frontend.enabled=true -Djdk.net.unixdomain.tmpdir=target" "-Dspring-boot.run.arguments=--server.port=18080"
exit /b %ERRORLEVEL%
