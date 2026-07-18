@echo off
setlocal

REM Ensure OpenSSL from Git for Windows is available (Adobe SSL setup requires it)
set "GIT_OPENSSL_BIN=C:\Program Files\Git\usr\bin"
if exist "%GIT_OPENSSL_BIN%\openssl.exe" (
    set "PATH=%GIT_OPENSSL_BIN%;%PATH%"
) else (
    echo OpenSSL not found at %GIT_OPENSSL_BIN%
    echo Install Git for Windows, then run this script again.
    exit /b 1
)

openssl version
if errorlevel 1 (
    echo OpenSSL is still not available in PATH.
    exit /b 1
)

echo.
echo Running Adobe SSL certificate setup for localhost...
echo When prompted:
echo   1. Choose "Automatically, set it up for me"
echo   2. Enter your Windows password if asked (devcert trust step)
echo.

npx @adobe/ccweb-add-on-ssl setup --hostname localhost -a off

endlocal
