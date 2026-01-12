@echo off
REM Simple startup script - installs dependencies and runs both servers

echo Installing dependencies...
call npm install

echo.
echo Setting up backend...
cd backend
if not exist "venv" (
    python -m venv venv
)
call venv\Scripts\activate.bat
pip install -r requirements.txt >nul 2>&1
python -c "from app.db.base import init_db; init_db()" 2>nul
cd ..

echo.
echo Starting both servers...
echo Frontend: http://localhost:3000
echo Backend: http://localhost:8000
echo.
call npm run dev:all
