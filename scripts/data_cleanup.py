"""
Data cleanup and maintenance script for the Indian Election Outcome Predictor.
Removes old data, optimizes database, and performs maintenance tasks.
"""

import sys
import os
from datetime import datetime, timedelta

# Add parent directory to path to import modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import ElectionDatabase

def cleanup_old_data(days_to_keep=30):
    """Clean up data older than specified days."""
    print(f"🧹 Cleaning up data older than {days_to_keep} days...")
    
    db = ElectionDatabase()
    
    # Get current data count
    current_data = db.get_all_scraped_data()
    initial_count = len(current_data)
    
    # Clean old data
    db.clear_old_data(days=days_to_keep)
    
    # Get updated count
    updated_data = db.get_all_scraped_data()
    final_count = len(updated_data)
    
    removed_count = initial_count - final_count
    
    print(f"✅ Cleanup complete!")
    print(f"📊 Records before cleanup: {initial_count}")
    print(f"📊 Records after cleanup: {final_count}")
    print(f"🗑️ Records removed: {removed_count}")

def optimize_database():
    """Optimize database performance."""
    print("⚡ Optimizing database...")
    
    import sqlite3
    
    db_path = "election_data.db"
    if os.path.exists(db_path):
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Vacuum database to reclaim space
        cursor.execute("VACUUM")
        
        # Analyze tables for query optimization
        cursor.execute("ANALYZE")
        
        conn.commit()
        conn.close()
        
        print("✅ Database optimization complete!")
    else:
        print("⚠️ Database file not found!")

def generate_data_report():
    """Generate a comprehensive data report."""
    print("📊 Generating data report...")
    
    db = ElectionDatabase()
    
    # Get all data
    scraped_data = db.get_all_scraped_data()
    prediction_history = db.get_prediction_history()
    
    print("\n" + "="*50)
    print("📈 ELECTION PREDICTOR DATA REPORT")
    print("="*50)
    print(f"📅 Report generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    if not scraped_data.empty:
        print("📊 SCRAPED DATA SUMMARY:")
        print(f"   Total records: {len(scraped_data)}")
        print(f"   Date range: {scraped_data['timestamp'].min()} to {scraped_data['timestamp'].max()}")
        print()
        
        print("🏛️ PARTY DISTRIBUTION:")
        party_counts = scraped_data['party'].value_counts()
        for party, count in party_counts.items():
            print(f"   {party}: {count} mentions")
        print()
        
        print("😊 SENTIMENT DISTRIBUTION:")
        sentiment_counts = scraped_data['sentiment'].value_counts()
        for sentiment, count in sentiment_counts.items():
            print(f"   {sentiment.title()}: {count} ({count/len(scraped_data)*100:.1f}%)")
        print()
        
        print("📡 SOURCE DISTRIBUTION:")
        source_counts = scraped_data['source'].value_counts()
        for source, count in source_counts.items():
            print(f"   {source.title()}: {count} records")
        print()
    
    if not prediction_history.empty:
        print("🎯 PREDICTION HISTORY:")
        print(f"   Total predictions: {len(prediction_history)}")
        
        latest_prediction = prediction_history.iloc[0]
        print(f"   Latest prediction: {latest_prediction['predicted_party']}")
        print(f"   Confidence: {latest_prediction['confidence_score']:.2%}")
        print(f"   Timestamp: {latest_prediction['timestamp']}")
        print()
        
        print("🏆 PREDICTION FREQUENCY:")
        pred_counts = prediction_history['predicted_party'].value_counts()
        for party, count in pred_counts.items():
            print(f"   {party}: {count} predictions ({count/len(prediction_history)*100:.1f}%)")
    
    print("="*50)

if __name__ == "__main__":
    print("🛠️ Election Predictor Maintenance Script")
    print("1. Data Cleanup")
    print("2. Database Optimization")
    print("3. Generate Report")
    print("4. Full Maintenance (All of the above)")
    
    choice = input("\nSelect option (1-4): ").strip()
    
    if choice == "1":
        days = input("Enter days to keep (default 30): ").strip()
        days = int(days) if days.isdigit() else 30
        cleanup_old_data(days)
    elif choice == "2":
        optimize_database()
    elif choice == "3":
        generate_data_report()
    elif choice == "4":
        cleanup_old_data()
        optimize_database()
        generate_data_report()
    else:
        print("❌ Invalid option selected!")
