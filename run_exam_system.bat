@echo off
TITLE ExamProctor AI — Startup
echo Starting ExamProctor AI System...
echo.

cd frontend-react

echo [1/2] Starting Mock Backend Server...
start "ExamProctor Backend" cmd /k "node server.cjs"

echo [2/2] Starting React Frontend...
start "ExamProctor Frontend" cmd /k "npm run dev -- --port 5173 --host"

echo.
echo Application will be available at: http://localhost:5173
echo.
echo You can close this window now. The servers will remain active in their own windows.
pause
