# backend/app/services/supabase_service.py
import os
from supabase import create_client, Client
from typing import List, Dict, Any

# Get Supabase credentials from environment variables
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_KEY")



supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

def save_scan_result(scan_result: Dict[str, Any]) -> None:
    """
    Save a scan result to the Supabase database.
    """
    try:
        table = supabase.table("scans")
        table.insert(scan_result).execute()
    except Exception as e:
        print(f"Error saving scan result to Supabase: {e}")

def get_scan_history() -> List[Dict[str, Any]]:
    """
    Get the scan history from the Supabase database.
    """
    try:
        table = supabase.table("scans")
        response = table.select("*").order("timestamp", desc=True).limit(10).execute()
        return response.data
    except Exception as e:
        print(f"Error getting scan history from Supabase: {e}")
        return []

def create_scans_table():
    """
    Create the scans table in the Supabase database if it doesn't exist.
    """
    try:
        # This is a placeholder. A robust implementation would use a proper migration tool.
        print("Ensuring 'scans' table exists in Supabase...")
    except Exception as e:
        print(f"Error with scans table: {e}")
