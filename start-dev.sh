#!/bin/bash

# CloudSentinel - Start Frontend and Backend Together

echo "🚀 Starting CloudSentinel Development Environment..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Python is installed
if ! command -v python &> /dev/null; then
    echo -e "${YELLOW}⚠️  Python not found. Please install Python 3.8+${NC}"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}⚠️  Node.js not found. Please install Node.js${NC}"
    exit 1
fi

# Check if backend dependencies are installed
if [ ! -d "backend/venv" ]; then
    echo -e "${BLUE}📦 Setting up backend virtual environment...${NC}"
    cd backend
    python -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
    cd ..
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
fi

# Check if frontend dependencies are installed
if [ ! -d "node_modules" ]; then
    echo -e "${BLUE}📦 Installing frontend dependencies...${NC}"
    npm install
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
fi

# Initialize backend database
echo -e "${BLUE}🗄️  Initializing database...${NC}"
cd backend
source venv/bin/activate
python -c "from app.db.base import init_db; init_db()" 2>/dev/null || echo "Database already initialized"
cd ..

echo ""
echo -e "${GREEN}✅ Starting servers...${NC}"
echo -e "${BLUE}Frontend:${NC} http://localhost:3000"
echo -e "${BLUE}Backend:${NC} http://localhost:8000"
echo -e "${BLUE}API Docs:${NC} http://localhost:8000/docs"
echo ""

# Start both servers using concurrently
npx concurrently \
  --names "FRONTEND,BACKEND" \
  --prefix-colors "cyan,magenta" \
  "npm run dev" \
  "cd backend && source venv/bin/activate && python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
