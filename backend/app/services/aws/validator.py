"""AWS credential validator."""

import boto3
from botocore.exceptions import ClientError, NoCredentialsError
from typing import Dict, Any
from app.utils.enums import CloudProvider


def validate_aws_credentials(
    access_key_id: str,
    secret_access_key: str,
) -> Dict[str, Any]:
    """
    Validate AWS credentials using STS GetCallerIdentity.
    Returns dict with 'valid' bool and 'account_id' if valid.
    """
    try:
        sts_client = boto3.client(
            'sts',
            aws_access_key_id=access_key_id,
            aws_secret_access_key=secret_access_key,
        )
        
        response = sts_client.get_caller_identity()
        
        return {
            "valid": True,
            "account_id": response.get("Account"),
            "user_arn": response.get("Arn"),
            "message": "AWS credentials are valid"
        }
    except NoCredentialsError:
        return {
            "valid": False,
            "message": "AWS credentials not provided"
        }
    except ClientError as e:
        error_code = e.response.get("Error", {}).get("Code", "Unknown")
        return {
            "valid": False,
            "message": f"AWS credential validation failed: {error_code}"
        }
    except Exception as e:
        return {
            "valid": False,
            "message": f"AWS credential validation error: {str(e)}"
        }
