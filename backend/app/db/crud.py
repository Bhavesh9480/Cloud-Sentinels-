"""CRUD operations for database."""

from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from app.models.scan import Scan
from app.models.finding import Finding
from app.utils.enums import ScanStatus, CloudProvider


def create_scan(
    db: Session,
    scan_id: str,
    cloud: CloudProvider,
    status: ScanStatus = ScanStatus.PENDING,
) -> Scan:
    """Create a new scan record."""
    scan = Scan(
        scan_id=scan_id,
        cloud=cloud,
        status=status,
    )
    db.add(scan)
    db.commit()
    db.refresh(scan)
    return scan


def get_scan(db: Session, scan_id: str) -> Optional[Scan]:
    """Get scan by scan_id."""
    return db.query(Scan).filter(Scan.scan_id == scan_id).first()


def update_scan_status(
    db: Session,
    scan_id: str,
    status: ScanStatus,
    summary: Optional[Dict[str, Any]] = None,
    findings_by_category_json: Optional[Dict[str, Any]] = None,
    warnings: Optional[List[Dict[str, Any]]] = None,
) -> Optional[Scan]:
    """Update scan status and results."""
    scan = get_scan(db, scan_id)
    if scan:
        scan.status = status
        if summary:
            scan.summary = summary
        if findings_by_category_json is not None:
            scan.findings_by_category = findings_by_category_json
        if warnings is not None:
            scan.warnings = warnings
        db.commit()
        db.refresh(scan)
    return scan


def create_findings(
    db: Session,
    scan_id: str,
    findings: List[Dict[str, Any]],
) -> List[Finding]:
    """Bulk create findings for a scan."""
    finding_objects = [
        Finding(
            scan_id=scan_id,
            **finding_data
        )
        for finding_data in findings
    ]
    db.bulk_save_objects(finding_objects)
    db.commit()
    return finding_objects


def get_scan_findings(db: Session, scan_id: str) -> List[Finding]:
    """Get all findings for a scan."""
    return db.query(Finding).filter(Finding.scan_id == scan_id).all()


def get_all_scans(db: Session, limit: int = 100) -> List[Scan]:
    """Get all scans, ordered by most recent."""
    return db.query(Scan).order_by(Scan.created_at.desc()).limit(limit).all()


def get_scans_by_cloud(db: Session, cloud: CloudProvider) -> List[Scan]:
    """Get scans by cloud provider."""
    return db.query(Scan).filter(Scan.cloud == cloud).all()


def get_dashboard_stats(db: Session) -> Dict[str, Any]:
    """Get aggregated dashboard statistics."""
    all_scans = get_all_scans(db, limit=1000)
    
    total_scans = len(all_scans)
    completed_scans = len([s for s in all_scans if s.status == ScanStatus.COMPLETED])
    failed_scans = len([s for s in all_scans if s.status == ScanStatus.FAILED])
    
    # Calculate average risk score
    risk_scores = [
        s.summary.get("risk_score", 0) if s.summary else 0
        for s in all_scans
        if s.status == ScanStatus.COMPLETED and s.summary
    ]
    avg_risk_score = sum(risk_scores) / len(risk_scores) if risk_scores else 0
    
    # Severity distribution
    severity_dist = {
        "critical": 0,
        "high": 0,
        "medium": 0,
        "low": 0,
        "info": 0
    }
    for scan in all_scans:
        if scan.summary:
            severity_dist["critical"] += scan.summary.get("critical", 0)
            severity_dist["high"] += scan.summary.get("high", 0)
            severity_dist["medium"] += scan.summary.get("medium", 0)
            severity_dist["low"] += scan.summary.get("low", 0)
            severity_dist["info"] += scan.summary.get("info", 0)
    
    # Cloud distribution
    cloud_dist = {"aws": 0, "azure": 0, "gcp": 0}
    for scan in all_scans:
        cloud_dist[scan.cloud.value] = cloud_dist.get(scan.cloud.value, 0) + 1
    
    return {
        "total_scans": total_scans,
        "completed_scans": completed_scans,
        "failed_scans": failed_scans,
        "average_risk_score": round(avg_risk_score, 2),
        "severity_distribution": severity_dist,
        "cloud_distribution": cloud_dist,
    }
