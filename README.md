# CloudSentinel

Multi-cloud security posture management tool with React frontend and FastAPI backend.

## 🚀 Quick Start

### Option 1: Run Both Together (Recommended)

**Windows:**
```bash
start-dev.bat
```

**Linux/Mac:**
```bash
chmod +x start-dev.sh
./start-dev.sh
```

**Using npm (Cross-platform):**
```bash
npm install
npm run install:backend
npm run dev:all
```

### Option 2: Run Separately

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Frontend:**
```bash
npm install
npm run dev
```

## 📋 Prerequisites

- **Python 3.8+** with pip
- **Node.js 18+** with npm
- Cloud provider credentials (AWS/Azure/GCP)

## 🌐 Access Points

Once running:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/api/health

## 📁 Project Structure

```
.
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── api/         # API routes
│   │   ├── services/    # Business logic
│   │   ├── models/      # Database models
│   │   └── schemas/     # Pydantic schemas
│   └── requirements.txt
├── components/          # React components
├── services/           # Frontend services
├── package.json
└── vite.config.ts
```

## 🔧 Configuration

### Backend Environment Variables

Create `backend/.env`:
```env
DATABASE_URL=sqlite:///./cloudsentinel.db
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
ENVIRONMENT=development
```

### Frontend Environment Variables

Create `.env` (optional, for AI features):
```env
GEMINI_API_KEY=your_api_key_here
```

## 🧪 Testing

**Backend:**
```bash
cd backend
source venv/bin/activate
pytest
```

**Frontend:**
```bash
npm test
```

## 📦 Production Build

**Frontend:**
```bash
npm run build
```

**Backend:**
```bash
cd backend
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
```

## 🔐 Security

- Credentials are never persisted
- All cloud operations are read-only
- CORS is configured for frontend domain
- Input validation via Pydantic schemas

## 📚 Documentation

- [Backend API Documentation](./backend/README.md)
- [API Usage Guide](./backend/API_USAGE.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

Proprietary - CloudSentinel
