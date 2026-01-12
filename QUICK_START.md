# 🚀 Quick Start Guide

## Run Both Frontend and Backend Together

### Windows Users

**Easiest way:**
```bash
start.bat
```

**Or using npm:**
```bash
npm install
npm run install:backend
npm start
```

### Linux/Mac Users

**Easiest way:**
```bash
chmod +x start-dev.sh
./start-dev.sh
```

**Or using npm:**
```bash
npm install
npm run install:backend
npm start
```

## What Happens

1. ✅ Checks for Python and Node.js
2. ✅ Sets up backend virtual environment (if needed)
3. ✅ Installs backend dependencies (if needed)
4. ✅ Installs frontend dependencies (if needed)
5. ✅ Initializes database
6. ✅ Starts both servers:
   - **Frontend** on http://localhost:3000
   - **Backend** on http://localhost:8000

## First Time Setup

If this is your first time running:

1. **Install Python 3.8+** from [python.org](https://www.python.org/downloads/)
2. **Install Node.js 18+** from [nodejs.org](https://nodejs.org/)
3. Run the startup script for your OS

## Access Points

Once running:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/api/health

## Troubleshooting

### Port Already in Use

If port 3000 or 8000 is already in use:

**Frontend (port 3000):**
- Edit `vite.config.ts` and change `port: 3000` to another port

**Backend (port 8000):**
- Edit `backend/start_server.py` and change `port=8000` to another port
- Update CORS_ORIGINS in `backend/.env` if needed

### Python Not Found

Make sure Python is in your PATH:
```bash
python --version
# or
python3 --version
```

### Backend Dependencies Error

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate
pip install -r requirements.txt
```

### Frontend Dependencies Error

```bash
npm install
```

## Manual Start (If Scripts Don't Work)

**Terminal 1 - Backend:**
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
python start_server.py
```

**Terminal 2 - Frontend:**
```bash
npm install
npm run dev
```

## Verify It's Working

1. ✅ Open http://localhost:3000 - Should see CloudSentinel frontend
2. ✅ Open http://localhost:8000/docs - Should see API documentation
3. ✅ Open http://localhost:8000/api/health - Should see `{"status":"healthy"}`

## Next Steps

1. Start a scan from the frontend
2. Check the backend logs for scan progress
3. View results in the dashboard

## Development Tips

- **Hot Reload**: Both frontend and backend support hot reload
- **API Proxy**: Frontend automatically proxies `/api/*` to backend
- **Logs**: Watch both terminal windows for real-time logs
- **Stop**: Press `Ctrl+C` in the terminal to stop both servers
