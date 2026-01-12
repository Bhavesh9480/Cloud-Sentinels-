"""GCP credential validator."""
import json
from google.api_core import exceptions
from google.auth import load_credentials_from_dict
from google.cloud import resourcemanager_v3 as resourcemanager
from typing import Dict, Any

def validate_gcp_credentials(
    project_id: str,
    service_account_key: str,
) -> Dict[str, Any]:
    """
    Validate GCP credentials using Resource Manager API.
    Returns dict with 'valid' bool and project info if valid.
    """
    try:
        # Parse service account key JSON
        try:
            key_dict = json.loads(service_account_key)
        except json.JSONDecodeError:
            return {
                "valid": False,
                "message": "Invalid service account key JSON format"
            }
        
        # Load credentials from the service account key
        credentials, project = load_credentials_from_dict(key_dict)
        
        # Verify project access
        client = resourcemanager.ProjectsClient(credentials=credentials)
        project_resource = client.get_project(name=f"projects/{project_id}")
        
        return {
            "valid": True,
            "project_id": project_resource.project_id,
            "display_name": project_resource.display_name,
            "message": "GCP credentials are valid"
        }
    except exceptions.Forbidden:
        return {
            "valid": False,
            "message": "GCP credential validation failed: The provided credentials are misconfigured or lack the necessary permissions."
        }
    except Exception:
        return {
            "valid": False,
            "message": "GCP credentials are valid, but they lack the necessary permissions to access the required resources."
        }
