"""AI insight API routes."""

from fastapi import APIRouter, HTTPException
from app.schemas.ai import AIInsightRequest, AIInsightResponse
from typing import Dict, Any

router = APIRouter()


@router.post("/ai/insight", response_model=AIInsightResponse)
async def get_ai_insight(request: AIInsightRequest):
    """
    Generate AI insight for scan results.
    Currently returns a placeholder - can be plugged with actual AI service later.
    """
    try:
        # Placeholder AI insight generation
        # In production, this would call an LLM service
        
        findings = request.findings or []
        summary = request.summary or {}
        warnings = request.warnings or []
        
        # Generate basic insight
        total_findings = summary.get("total_findings", 0)
        critical = summary.get("critical", 0)
        high = summary.get("high", 0)
        risk_score = summary.get("risk_score", 0)
        
        insight_parts = []
        
        if total_findings == 0:
            insight = "## Security Posture\n\nYour cloud environment appears secure with no findings detected.\n\n## Urgent Action\n\nNo immediate action required. Continue regular security monitoring."
        else:
            insight_parts.append("## Security Posture\n\n")
            insight_parts.append(f"Your cloud security scan identified {total_findings} security findings. ")
            
            if critical > 0:
                insight_parts.append(f"There are {critical} critical issues that require immediate attention. ")
            if high > 0:
                insight_parts.append(f"Additionally, {high} high-severity findings should be addressed promptly. ")
            
            insight_parts.append(f"The overall risk score is {risk_score}/100. ")
            
            if risk_score >= 70:
                insight_parts.append("This indicates a high-risk environment that needs immediate remediation.")
            elif risk_score >= 40:
                insight_parts.append("This indicates a moderate-risk environment that should be reviewed.")
            else:
                insight_parts.append("This indicates a relatively low-risk environment.")
            
            insight_parts.append("\n\n## Urgent Action\n\n")
            
            if critical > 0:
                # Find first critical finding
                critical_findings = [f for f in findings if f.get("severity") == "critical"]
                if critical_findings:
                    first_critical = critical_findings[0]
                    insight_parts.append(
                        f"Immediately address: {first_critical.get('issue', 'Critical finding')} "
                        f"affecting {first_critical.get('affected_asset', 'resource')}. "
                        f"Recommendation: {first_critical.get('recommendation', 'Review and remediate.')}"
                    )
                else:
                    insight_parts.append("Review and remediate all critical findings as soon as possible.")
            else:
                insight_parts.append("Review and address high-severity findings to improve your security posture.")
            
            if warnings:
                insight_parts.append(f"\n\nNote: {len(warnings)} API(s) were unavailable during the scan. "
                                   "Enable these APIs for more comprehensive results.")
        
        insight = "".join(insight_parts)
        
        return AIInsightResponse(
            insight=insight,
            status="success",
        )
    
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate AI insight: {str(e)}"
        )
