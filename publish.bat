@echo off
setlocal
echo ======================================================
echo   Livacord Publish (Landing + /app)
echo ======================================================
node "%~dp0scripts\publish.mjs" %*
if %ERRORLEVEL% neq 0 (
  echo.
  echo [ERROR] Publish failed with code %ERRORLEVEL%.
  exit /b %ERRORLEVEL%
)
echo.
echo [OK] Publish finished successfully!
endlocal
