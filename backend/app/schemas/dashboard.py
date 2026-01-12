"""Dashboard-related schemas."""

from pydantic import BaseModel
from typing import Dict


class DashboardStats(BaseModel):
    """Dashboard statistics schema."""
    total_scans: int
    completed_scans: int
    failed_scans: int
    average_risk_score: float
    severity_distribution: Dict[str, int]
    cloud_distribution: Dict[str, int]
