@echo off
cd /d "%~dp0"
echo.
echo === دليل البناء العُماني OBC 2025 ===
echo.
echo Opening http://localhost:4173 ...
echo Press Ctrl+C to stop
echo.
start "" http://localhost:4173
python serve_dist.py
pause
