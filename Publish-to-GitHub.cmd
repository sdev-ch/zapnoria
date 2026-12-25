@echo off
cd /d "%~dp0"
powershell -NoProfile -File "%~dp0scripts\publish-sdev.ps1"
pause
