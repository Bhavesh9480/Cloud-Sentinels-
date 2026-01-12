"""Enums for CloudSentinel backend."""

from enum import Enum


class CloudProvider(str, Enum):
    """Supported cloud providers."""
    AWS = "aws"
    AZURE = "azure"
    GCP = "gcp"


class Severity(str, Enum):
    """Severity levels for findings."""
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    INFO = "info"


class ScanStatus(str, Enum):
    """Scan execution status."""
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class FindingCategory(str, Enum):
    """Finding categories."""
    IAM = "IAM"
    NETWORK = "Network"
    STORAGE = "Storage"
    ENCRYPTION = "Encryption"
    COMPUTE = "Compute"
    MONITORING = "Monitoring"
    COMPLIANCE = "Compliance"


class ComplianceFramework(str, Enum):
    """Compliance frameworks."""
    CIS = "CIS"
    NIST = "NIST"
