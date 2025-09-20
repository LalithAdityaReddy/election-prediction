@echo off
REM Indian Election Outcome Predictor - Windows Startup Script
REM This script initializes the database and starts the Streamlit application

echo 🇮🇳 Indian Election Outcome Predictor
echo ======================================

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python 3.8+ to continue.
    pause
    exit /b 1
)

echo 📦 Installing dependencies...
pip install -r requirements.txt

echo 🔧 Initializing database...
python scripts/initialize_database.py

echo 🧪 Testing API connections...
python scripts/test_apis.py

echo 🚀 Starting Election Predictor Dashboard...
echo 📱 Open your browser and navigate to: http://localhost:8501
echo ⏹️  Press Ctrl+C to stop the application
echo.

streamlit run app.py
