"""AWS scan executor."""

from typing import Dict, List, Any
from app.services.aws.validator import validate_aws_credentials
from app.services.aws.discovery import discover_aws_resources
from app.services.aws.rules import apply_aws_rules


def execute_aws_scan(
    access_key_id: str,
    secret_access_key: str,
) -> Dict[str, Any]:
    """
    Execute complete AWS scan.
    Returns resources, findings, and warnings.
    """
    warnings: List[Dict[str, Any]] = []
    
    # Discover resources (with multi-API pattern)
    resources = discover_aws_resources(
        access_key_id=access_key_id,
        secret_access_key=secret_access_key,
        warnings=warnings,
    )
    
    # Apply security rules
    findings = apply_aws_rules(resources, warnings)
    
    return {
        "resources": resources,
        "findings": findings,
        "warnings": warnings,
    }
