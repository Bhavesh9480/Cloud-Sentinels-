"""Risk scoring engine."""

from typing import List, Dict, Any
from app.utils.enums import Severity
from app.utils.helpers import calculate_risk_score


class RiskEngine:
    """Engine for calculating risk scores and severity distributions."""
    
    @staticmethod
    def calculate_risk_score_from_findings(
        findings: List[Dict[str, Any]],
    ) -> int:
        """
        Calculate risk score from findings.
        critical=10, high=7, medium=4, low=1
        Capped at 100.
        """
        severity_counts = {
            Severity.CRITICAL: 0,
            Severity.HIGH: 0,
            Severity.MEDIUM: 0,
            Severity.LOW: 0,
            Severity.INFO: 0,
        }
        
        for finding in findings:
            severity = finding.get("severity")
            if severity in severity_counts:
                severity_counts[severity] += 1
        
        return calculate_risk_score(
            critical=severity_counts[Severity.CRITICAL],
            high=severity_counts[Severity.HIGH],
            medium=severity_counts[Severity.MEDIUM],
            low=severity_counts[Severity.LOW],
        )
    
    @staticmethod
    def get_severity_distribution(
        findings: List[Dict[str, Any]],
    ) -> Dict[str, int]:
        """Get severity distribution from findings."""
        distribution = {
            "critical": 0,
            "high": 0,
            "medium": 0,
            "low": 0,
            "info": 0,
        }
        
        for finding in findings:
            severity = finding.get("severity", "").lower()
            if severity in distribution:
                distribution[severity] += 1
        
        return distribution
