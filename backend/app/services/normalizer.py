"""Normalization layer for cloud-agnostic findings."""

from typing import List, Dict, Any
from app.utils.enums import CloudProvider, Severity, FindingCategory
from app.schemas.finding import Finding as FindingSchema


class Normalizer:
    """Normalizes findings from different cloud providers to unified schema."""
    
    @staticmethod
    def normalize_findings(
        cloud: CloudProvider,
        findings: List[Dict[str, Any]],
    ) -> List[Dict[str, Any]]:
        """
        Normalize findings to unified schema.
        Ensures all findings match the Finding schema.
        """
        normalized = []
        
        for finding in findings:
            # Ensure all required fields are present
            normalized_finding = {
                "resource_type": finding.get("resource_type", "Unknown"),
                "resource_id": finding.get("resource_id", "unknown"),
                "affected_asset": finding.get("affected_asset", finding.get("resource_id", "unknown")),
                "issue": finding.get("issue", "Security issue detected"),
                "severity": finding.get("severity", Severity.MEDIUM.value),
                "file_path": finding.get("file_path", ""),
                "recommendation": finding.get("recommendation", "Review and remediate this issue."),
                "auto_fix": finding.get("auto_fix", ""),
                "category": finding.get("category", FindingCategory.COMPLIANCE.value),
                "file_type": finding.get("file_type", ""),
                "benchmark": finding.get("benchmark"),
            }
            
            # Validate severity
            if normalized_finding["severity"] not in [s.value for s in Severity]:
                normalized_finding["severity"] = Severity.MEDIUM.value
            
            normalized.append(normalized_finding)
        
        return normalized
    
    @staticmethod
    def calculate_findings_by_category(
        findings: List[Dict[str, Any]],
    ) -> List[Dict[str, int]]:
        """Calculate findings grouped by category."""
        category_counts = {}
        
        for finding in findings:
            category = finding.get("category", "Other")
            category_counts[category] = category_counts.get(category, 0) + 1
        
        return [
            {"name": category, "count": count}
            for category, count in sorted(
                category_counts.items(),
                key=lambda x: x[1],
                reverse=True
            )
        ]
    
    @staticmethod
    def calculate_total_resources(
        cloud: CloudProvider,
        resources: Dict[str, Any],
    ) -> int:
        """Calculate total number of resources discovered."""
        total = 0
        
        if cloud == CloudProvider.AWS:
            total += len(resources.get("ec2_instances", []))
            total += len(resources.get("security_groups", []))
            total += len(resources.get("s3_buckets", []))
            total += len(resources.get("iam_users", []))
        elif cloud == CloudProvider.AZURE:
            total += len(resources.get("virtual_machines", []))
            total += len(resources.get("network_security_groups", []))
            total += len(resources.get("storage_accounts", []))
            total += len(resources.get("role_assignments", []))
        elif cloud == CloudProvider.GCP:
            total += len(resources.get("compute_instances", []))
            total += len(resources.get("firewalls", []))
            total += len(resources.get("storage_buckets", []))
            total += len(resources.get("iam_policies", []))
        
        return total
