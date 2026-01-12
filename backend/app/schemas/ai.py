"""AI-related schemas."""

from pydantic import BaseModel
from typing import Optional


class AIInsightRequest(BaseModel):
    """Request for AI insight."""
    scan_id: Optional[str] = None
    findings: Optional[list] = None
    summary: Optional[dict] = None
    warnings: Optional[list] = None


class AIInsightResponse(BaseModel):
    """AI insight response."""
    insight: str
    status: str = "success"
