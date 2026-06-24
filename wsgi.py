"""
WSGI entry point for PythonAnywhere deployment.
PythonAnywhere will use this file to run the Flask app.
"""
import sys
from pathlib import Path

# Add the app directory to the Python path
app_dir = Path(__file__).parent
sys.path.insert(0, str(app_dir))

from app import app

if __name__ == "__main__":
    app.run()
