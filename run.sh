#!/bin/bash

# Indian Election Outcome Predictor - Startup Script
# This script initializes the database and starts the Streamlit application

echo "🇮🇳 Indian Election Outcome Predictor"
echo "======================================"

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8+ to continue."
    exit 1
fi

# Check if pip is installed
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 is not installed. Please install pip to continue."
    exit 1
fi

echo "📦 Installing dependencies..."
pip3 install -r requirements.txt

echo "🔧 Initializing database..."
python3 scripts/initialize_database.py

echo "🧪 Testing API connections..."
python3 scripts/test_apis.py

echo "🚀 Starting Election Predictor Dashboard..."
echo "📱 Open your browser and navigate to: http://localhost:8501"
echo "⏹️  Press Ctrl+C to stop the application"
echo ""

streamlit run app.py
