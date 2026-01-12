"""Common schemas."""

from pydantic import BaseModel
from typing import Optional, List, Dict, Any


class Warning(BaseModel):
    """Warning schema for API failures."""
    cloud: str
    api: str
    severity: str
    message: str


class ErrorResponse(BaseModel):
    """Error response schema."""
    message: str
    reason: Optional[str] = None
    domain: Optional[str] = None
    metadata: Optional[List[Dict[str, str]]] = None
