# Installation Guide

## Quick Fix for Missing Dependencies

If you see `ModuleNotFoundError: No module named 'azure'` or similar errors:

### Windows (PowerShell)
```powershell
cd backend
python -m pip install -r requirements.txt
```

### Linux/Mac
```bash
cd backend
pip install -r requirements.txt
```

## Full Setup

### 1. Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

Or if using a virtual environment (recommended):

```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate

# Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
```

### 2. Install Node.js Dependencies

```bash
npm install
```

### 3. Start Both Servers

```bash
npm start
```

## Troubleshooting

### SQLAlchemy Version Conflict

If you see a warning about SQLAlchemy version conflict with `dataset` package, you can ignore it. The backend uses SQLAlchemy 2.0.36 which is correct for our use case.

### Port Already in Use

If port 3000 or 8000 is already in use:

1. **Frontend (port 3000)**: Edit `vite.config.ts` and change the port
2. **Backend (port 8000)**: Edit `backend/start_server.py` and change `port=8000`

### Python Not Found

Make sure Python 3.8+ is installed and in your PATH:
```bash
python --version
```

### Permission Errors

On Linux/Mac, you might need `sudo`:
```bash
sudo pip install -r backend/requirements.txt
```

But it's better to use a virtual environment to avoid permission issues.
