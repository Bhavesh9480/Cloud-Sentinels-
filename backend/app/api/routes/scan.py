"""Scan-related API routes."""

from fastapi import APIRouter, HTTPException, BackgroundTasks, Depends
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.scan import (
    ScanStartRequest,
    ScanStartResponse,
    ScanResult,
    ScanStatusResponse,
)
from app.schemas.common import ErrorResponse
from app.utils.enums import ScanStatus, CloudProvider
from app.utils.helpers import generate_scan_id, get_timestamp
from app.services.scan_orchestrator import ScanOrchestrator
from app.services.supabase_service import get_scan_history
from app.db import crud
from typing import Dict, Any, List

import logging

router = APIRouter()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@router.post("/scan/start", response_model=ScanStartResponse)
async def start_scan(
    request: ScanStartRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    """
    Start a new security scan.
    First validates credentials, then starts scan in background.
    """
    try:
        # Convert credentials to dict format
        credentials_dict = {
            "aws": request.credentials.aws if request.credentials.aws else {},
            "azure": request.credentials.azure if request.credentials.azure else {},
            "gcp": request.credentials.gcp if request.credentials.gcp else {},
        }
    
        
        # Validate credentials FIRST (pre-scan requirement)
        print("Cloud requested:", request.cloud)

        validation_result = ScanOrchestrator.validate_credentials(
            cloud=request.cloud,
            credentials=credentials_dict,
        )
        
        if not validation_result.get("valid", False):
            return JSONResponse(
                status_code=400,
                content={
                    "valid": False,
                    "message": validation_result.get("message", "Credential validation failed"),
                },
            )
        
        # Credentials are valid - generate scan ID and start scan
        scan_id = generate_scan_id()
        
        # Create scan record in database
        scan = crud.create_scan(
            db=db,
            scan_id=scan_id,
            cloud=request.cloud,
            status=ScanStatus.RUNNING,
        )
        
        # Start scan in background
        background_tasks.add_task(
            execute_scan_background,
            scan_id=scan_id,
            cloud=request.cloud,
            credentials=credentials_dict,
        )
        
        return ScanStartResponse(
            scan_id=scan_id,
            cloud=request.cloud,
            status=ScanStatus.RUNNING,
            credential_status="valid",
            message="Credentials validated. Scan started.",
        )
    
    except Exception as e:
        logger.error(f"Failed to start scan: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Failed to start scan: {str(e)}"
        )


def execute_scan_background(
    scan_id: str,
    cloud: CloudProvider,
    credentials: Dict[str, Any],
):
    """Execute scan in background task."""
    from app.db.base import SessionLocal
    
    db = SessionLocal()
    logger.info(f"Starting background scan for scan_id: {scan_id}")
    try:
        # Update status to running
        crud.update_scan_status(
            db=db,
            scan_id=scan_id,
            status=ScanStatus.RUNNING,
        )
        
        # Execute scan
        scan_result = ScanOrchestrator.execute_scan(
            scan_id=scan_id,
            cloud=cloud,
            credentials=credentials,
        )
        
        # Store findings in database
        from app.utils.enums import Severity
        from app.services.normalizer import Normalizer # Import Normalizer
        
        raw_findings = scan_result.get("findings", [])
        findings_data = []
        for f in raw_findings: # Iterate over raw_findings
            severity_str = f.get("severity", "medium")
            # Convert string to Severity enum
            try:
                severity_enum = Severity(severity_str.lower())
            except ValueError:
                severity_enum = Severity.MEDIUM
            
            findings_data.append({
                "resource_type": f.get("resource_type"),
                "resource_id": f.get("resource_id"),
                "affected_asset": f.get("affected_asset"),
                "issue": f.get("issue"),
                "severity": severity_enum,
                "file_path": f.get("file_path"),
                "recommendation": f.get("recommendation"),
                "auto_fix": f.get("auto_fix"),
                "category": f.get("category"),
                "file_type": f.get("file_type"),
                "benchmark": f.get("benchmark"),
                "compliance_mappings": f.get("compliance_mappings"),
            })
        
        if findings_data:
            crud.create_findings(db=db, scan_id=scan_id, findings=findings_data)
        
        # Calculate findings by category from raw findings for storage in Scan model
        findings_by_category = Normalizer.calculate_findings_by_category(raw_findings) # Calculate here
        
        # Update scan with results
        crud.update_scan_status(
            db=db,
            scan_id=scan_id,
            status=ScanStatus.COMPLETED,
            summary=scan_result.get("summary"),
            findings_by_category_json=findings_by_category, # Pass calculated findings by category
            warnings=scan_result.get("warnings"),
        )
        logger.info(f"Successfully completed background scan for scan_id: {scan_id}")
    
    except Exception as e:
        logger.error(f"Background scan failed for scan_id: {scan_id}. Error: {e}", exc_info=True)
        # Mark scan as failed
        try:
            crud.update_scan_status(
                db=db,
                scan_id=scan_id,
                status=ScanStatus.FAILED,
            )
        except:
            pass
    finally:
        db.close()


@router.get("/scan/{scan_id}/status", response_model=ScanStatusResponse)
async def get_scan_status(
    scan_id: str,
    db: Session = Depends(get_db),
):
    """Get scan status."""
    scan = crud.get_scan(db=db, scan_id=scan_id)
    
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    
    return ScanStatusResponse(
        scan_id=scan.scan_id,
        status=scan.status,
        cloud=scan.cloud,
        timestamp=scan.timestamp.isoformat() + "Z",
        progress="Scanning resources..." if scan.status == ScanStatus.RUNNING else None,
    )


@router.get("/scan/{scan_id}/results", response_model=ScanResult)
async def get_scan_results(
    scan_id: str,
    db: Session = Depends(get_db),
):
    """Get complete scan results."""
    scan = crud.get_scan(db=db, scan_id=scan_id)
    
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    
    # The `scan.findings` is now a relationship that is loaded by SQLAlchemy.
    findings_orm = scan.findings
    findings = [
        {
            "resource_type": f.resource_type,
            "resource_id": f.resource_id,
            "affected_asset": f.affected_asset,
            "issue": f.issue,
            "severity": f.severity.value,
            "file_path": f.file_path or "",
            "recommendation": f.recommendation,
            "auto_fix": f.auto_fix or "",
            "category": f.category,
            "file_type": f.file_type or "",
            "benchmark": f.benchmark,
            "compliance_mappings": f.compliance_mappings
        }
        for f in findings_orm
    ]
    
    findings_by_category = scan.findings_by_category if scan.findings_by_category is not None else {}
    if not findings_by_category: # Check if it's still empty
        from app.services.normalizer import Normalizer
        findings_by_category = Normalizer.calculate_findings_by_category(findings)
    
    # Build summary
    from app.schemas.scan import Summary
    summary = Summary(
        total_resources=scan.summary.get("total_resources", 0) if scan.summary else 0,
        total_findings=scan.summary.get("total_findings", 0) if scan.summary else 0,
        critical=scan.summary.get("critical", 0) if scan.summary else 0,
        high=scan.summary.get("high", 0) if scan.summary else 0,
        medium=scan.summary.get("medium", 0) if scan.summary else 0,
        low=scan.summary.get("low", 0) if scan.summary else 0,
        info=scan.summary.get("info", 0) if scan.summary else 0,
        risk_score=scan.summary.get("risk_score", 0) if scan.summary else 0,
    )
    
    return ScanResult(
        scan_id=scan.scan_id,
        cloud=scan.cloud,
        status=scan.status,
        timestamp=scan.timestamp.isoformat() + "Z",
        summary=summary,
        findings=findings,
        findings_by_category=findings_by_category,
        warnings=scan.warnings or [],
    )


@router.get("/scan/history", response_model=List[ScanResult])
async def get_history():
    """Get scan history."""
    return get_scan_history()
