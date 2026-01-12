"""Main FastAPI application."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv
from app.api.routes import scan, dashboard, auth, ai, health
from app.db.base import init_db
from app.services.supabase_service import create_scans_table

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '..', '.env'))

# Initialize database
init_db()
create_scans_table()

# Create FastAPI app
app = FastAPI(
    title="CloudSentinel API",
    description="Multi-cloud security posture management API",
    version="1.0.0",
)

# Configure CORS
cors_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://localhost:3000,http://127.0.0.1:3000,http://localhost:8080,http://127.0.0.1:8080"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, prefix="/api", tags=["health"])
app.include_router(auth.router, prefix="/api", tags=["auth"])
app.include_router(scan.router, prefix="/api", tags=["scan"])
app.include_router(dashboard.router, prefix="/api", tags=["dashboard"])
app.include_router(ai.router, prefix="/api", tags=["ai"])


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "CloudSentinel API",
        "version": "1.0.0",
        "status": "running"
    }
