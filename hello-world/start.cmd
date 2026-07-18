@echo off
setlocal

set "GIT_OPENSSL_BIN=C:\Program Files\Git\usr\bin"
if exist "%GIT_OPENSSL_BIN%\openssl.exe" (
    set "PATH=%GIT_OPENSSL_BIN%;%PATH%"
)

call npm run start

endlocal
