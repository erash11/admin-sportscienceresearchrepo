@echo off
setlocal
cd /d "%~dp0"
node "%~dp0scripts\start-ask-library-pilot.mjs"
if errorlevel 1 (
  echo.
  echo Ask the Library did not start. Take a screenshot of this window and send it to the pilot lead.
  pause
)
endlocal
