"""Scan-related schemas."""

from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from app.utils.enums import CloudProvider, ScanStatus
from app.schemas.finding import Finding, FindingCategory
from app.schemas.common import Warning


class Credentials(BaseModel):
    """Credentials schema."""
    aws: Optional[Dict[str, str]] = None
    azure: Optional[Dict[str, str]] = None
    gcp: Optional[Dict[str, str]] = None


class ScanStartRequest(BaseModel):
    """Request to start a scan."""
    cloud: CloudProvider
    credentials: Credentials


class ScanStartResponse(BaseModel):
    """Response from starting a scan."""
    scan_id: str
    cloud: CloudProvider
    status: ScanStatus
    credential_status: str  # "valid" or "not_valid"
    message: str


class Summary(BaseModel):
    """Scan summary schema."""
    total_resources: int
    total_findings: int
    critical: int
    high: int
    medium: int
    low: int
    info: int
    risk_score: int


class ScanResult(BaseModel):
    """Complete scan result schema."""
    scan_id: str
    cloud: CloudProvider
    status: ScanStatus
    timestamp: str
    summary: Summary
    findings: List[Finding]
    findings_by_category: List[FindingCategory]
    warnings: Optional[List[Warning]] = None


class ScanStatusResponse(BaseModel):
    """Scan status response."""
    scan_id: str
    status: ScanStatus
    cloud: CloudProvider
    timestamp: str
    progress: Optional[str] = None
