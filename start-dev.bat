@echo off
REM CloudSentinel - Start Frontend and Backend Together (Windows)

echo 🚀 Starting CloudSentinel Development Environment...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Python not found. Please install Python 3.8+
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Node.js not found. Please install Node.js
    exit /b 1
)

REM Check if backend dependencies are installed
if not exist "backend\venv" (
    echo 📦 Setting up backend virtual environment...
    cd backend
    python -m venv venv
    call venv\Scripts\activate.bat
    pip install -r requirements.txt
    cd ..
    echo ✅ Backend dependencies installed
)

REM Check if frontend dependencies are installed
if not exist "node_modules" (
    echo 📦 Installing frontend dependencies...
    call npm install
    echo ✅ Frontend dependencies installed
)

REM Initialize backend database
echo 🗄️  Initializing database...
cd backend
call venv\Scripts\activate.bat
python -c "from app.db.base import init_db; init_db()" 2>nul || echo Database already initialized
cd ..

echo.
echo ✅ Starting servers...
echo Frontend: http://localhost:3000
echo Backend: http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo.

REM Start both servers
start "CloudSentinel Frontend" cmd /k "npm run dev"
timeout /t 2 /nobreak >nul
start "CloudSentinel Backend" cmd /k "cd backend && venv\Scripts\activate.bat && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

echo.
echo ✅ Both servers are starting in separate windows.
echo Press any key to exit this window (servers will continue running)...
pause >nul
