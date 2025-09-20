"""
Initialize the database with sample data for the Indian Election Outcome Predictor.
This script sets up the database and loads initial data for immediate functionality.
"""

import sys
import os
import pandas as pd
from datetime import datetime

# Add parent directory to path to import modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import ElectionDatabase
from model import ElectionPredictor

def initialize_database():
    """Initialize database with sample data."""
    print("🔄 Initializing Election Predictor Database...")
    
    # Initialize components
    db = ElectionDatabase()
    predictor = ElectionPredictor()
    
    # Load sample data
    sample_data_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data', 'dummy_election_data.csv')
    
    if os.path.exists(sample_data_path):
        print("📊 Loading sample data...")
        df = pd.read_csv(sample_data_path)
        
        # Analyze sentiment for sample data
        print("🤖 Analyzing sentiment...")
        analyzed_df = predictor.analyze_dataframe(df)
        
        # Insert into database
        print("💾 Storing data in database...")
        data_list = analyzed_df.to_dict('records')
        db.insert_scraped_data(data_list)
        
        # Generate initial prediction
        print("🎯 Generating initial prediction...")
        prediction = predictor.predict_leading_party(analyzed_df)
        
        if prediction:
            db.insert_prediction(prediction)
            print(f"✅ Initial prediction: {prediction['predicted_party']} (Confidence: {prediction['confidence_score']:.2%})")
        
        print(f"✅ Database initialized with {len(data_list)} sample records!")
        
    else:
        print("⚠️ Sample data file not found. Creating minimal database structure...")
    
    print("🎉 Database initialization complete!")

if __name__ == "__main__":
    initialize_database()
