"""Finding-related schemas."""

from pydantic import BaseModel
from typing import Optional
from app.utils.enums import Severity


class Finding(BaseModel):
    """Finding schema."""
    resource_type: str
    resource_id: str
    affected_asset: str
    issue: str
    severity: Severity
    file_path: str
    recommendation: str
    auto_fix: str
    category: str
    file_type: str
    benchmark: Optional[str] = None


class FindingCategory(BaseModel):
    """Finding category schema."""
    name: str
    count: int
