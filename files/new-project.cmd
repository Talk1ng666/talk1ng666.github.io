@echo off
rem new-project.cmd  <name>  [root]
rem Double-click friendly wrapper: this machine blocks .ps1 by execution policy,
rem so we run PowerShell with -ExecutionPolicy Bypass for this one call only.
setlocal
if "%~1"=="" (
  echo Usage: new-project.cmd ^<name^>  [root]
  echo Example: new-project.cmd 02_LED_marquee
  echo          new-project.cmd 03_key D:\stm32\STM32Project
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0new-project.ps1" -Name "%~1" %2 %3
echo.
pause
