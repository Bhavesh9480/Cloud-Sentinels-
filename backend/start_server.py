#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Cross-platform backend server starter.
This script handles virtual environment activation and server startup.
"""

import os
import sys
import subprocess
import platform

# Fix Windows console encoding for Unicode characters
if sys.platform == 'win32':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except AttributeError:
        # Python < 3.7
        import codecs
        sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
        sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')

def check_dependencies():
    """Check if critical dependencies are installed."""
    try:
        import uvicorn
        import fastapi
        import azure.identity
        import boto3
        import google.cloud.compute
        return True
    except ImportError as e:
        print(f"[ERROR] Missing dependency: {e}")
        print("\n[INFO] Please install backend dependencies:")
        print("   cd backend")
        print("   pip install -r requirements.txt")
        return False

def main():
    """Start the FastAPI server."""
    # Check if dependencies are installed
    if not check_dependencies():
        sys.exit(1)
    
    # Start uvicorn
    try:
        import uvicorn
        print("=" * 50)
        print("Starting CloudSentinel Backend...")
        print("Backend API: http://localhost:8000")
        print("API Docs: http://localhost:8000/docs")
        print("=" * 50)
        uvicorn.run(
            "app.main:app",
            host="0.0.0.0",
            port=8000,
            reload=True
        )
    except ImportError as e:
        print(f"[ERROR] {e}")
        print("Please install dependencies: pip install -r requirements.txt")
        sys.exit(1)
    except Exception as e:
        print(f"[ERROR] Error starting server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
