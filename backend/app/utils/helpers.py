"""Helper utilities for CloudSentinel backend."""

import uuid
from datetime import datetime
from typing import Any, Callable, Dict, List, Optional

from app.utils.enums import CloudProvider


def generate_scan_id() -> str:
    """Generate a unique scan ID."""
    return f"scan-{uuid.uuid4().hex[:12]}"


def safe_call(
    fn: Callable[[], Any],
    api_name: str,
    cloud: CloudProvider,
    warnings: List[Dict[str, Any]],
) -> Optional[Any]:
    """
    Safely call a cloud API function.
    If it fails, add a warning and return None instead of raising.
    """
    try:
        return fn()
    except Exception as e:
        error_msg = str(e).lower()
        
        # Determine if it's a permission/API disabled error
        is_permission_error = any(
            keyword in error_msg
            for keyword in [
                "permission",
                "forbidden",
                "unauthorized",
                "access denied",
                "not enabled",
                "not configured",
                "accessnotconfigured",
                "403",
                "401",
            ]
        )
        
        if is_permission_error:
            warnings.append({
                "cloud": cloud.value,
                "api": api_name,
                "severity": "warning",
                "message": f"Enable or allow permission for {api_name} to fetch more precise data"
            })
        else:
            # For other errors, still add warning but with different message
            warnings.append({
                "cloud": cloud.value,
                "api": api_name,
                "severity": "warning",
                "message": f"{api_name} is currently unavailable: {str(e)[:100]}"
            })
        
        return None


def get_timestamp() -> str:
    """Get current ISO timestamp."""
    return datetime.utcnow().isoformat() + "Z"


def calculate_risk_score(
    critical: int,
    high: int,
    medium: int,
    low: int,
) -> int:
    """
    Calculate risk score based on severity counts.
    critical=10, high=7, medium=4, low=1
    Capped at 100.
    """
    score = (critical * 10) + (high * 7) + (medium * 4) + (low * 1)
    return min(score, 100)
