"""Authentication routes (placeholder for future auth)."""

from fastapi import APIRouter

router = APIRouter()


@router.post("/auth/login")
async def login():
    """Login endpoint (placeholder)."""
    return {"message": "Authentication not yet implemented"}


@router.post("/auth/logout")
async def logout():
    """Logout endpoint (placeholder)."""
    return {"message": "Authentication not yet implemented"}