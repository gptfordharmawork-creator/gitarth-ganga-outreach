@echo off
title Gitarth Ganga - local server
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
  python server.py
  goto :end
)
where py >nul 2>nul
if %errorlevel%==0 (
  py server.py
  goto :end
)
echo Python was not found on this computer.
echo Install it from https://www.python.org/downloads/ (tick "Add to PATH"), then run this file again.
pause
:end
