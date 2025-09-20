"""
Database operations for the Indian Election Outcome Predictor.
Handles SQLite database creation, data insertion, and retrieval.
"""

import sqlite3
import pandas as pd
from datetime import datetime
import os

class ElectionDatabase:
    def __init__(self, db_path="election_data.db"):
        """Initialize database connection and create tables if they don't exist."""
        self.db_path = db_path
        self.init_database()
    
    def init_database(self):
        """Create database tables if they don't exist."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Create scraped_data table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS scraped_data (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                text TEXT NOT NULL,
                party TEXT NOT NULL,
                sentiment TEXT,
                sentiment_score REAL,
                source TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create predictions table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS predictions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                predicted_party TEXT NOT NULL,
                confidence_score REAL,
                total_mentions INTEGER,
                positive_mentions INTEGER,
                negative_mentions INTEGER,
                neutral_mentions INTEGER,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def insert_scraped_data(self, data_list):
        """Insert scraped data into the database."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        for data in data_list:
            cursor.execute('''
                INSERT INTO scraped_data (text, party, sentiment, sentiment_score, source, timestamp)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (data['text'], data['party'], data['sentiment'], 
                  data['sentiment_score'], data['source'], data['timestamp']))
        
        conn.commit()
        conn.close()
    
    def insert_prediction(self, prediction_data):
        """Insert prediction results into the database."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO predictions (predicted_party, confidence_score, total_mentions, 
                                   positive_mentions, negative_mentions, neutral_mentions, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (prediction_data['predicted_party'], prediction_data['confidence_score'],
              prediction_data['total_mentions'], prediction_data['positive_mentions'],
              prediction_data['negative_mentions'], prediction_data['neutral_mentions'],
              prediction_data['timestamp']))
        
        conn.commit()
        conn.close()
    
    def get_all_scraped_data(self):
        """Retrieve all scraped data from the database."""
        conn = sqlite3.connect(self.db_path)
        df = pd.read_sql_query("SELECT * FROM scraped_data ORDER BY timestamp DESC", conn)
        conn.close()
        return df
    
    def get_prediction_history(self):
        """Retrieve prediction history from the database."""
        conn = sqlite3.connect(self.db_path)
        df = pd.read_sql_query("SELECT * FROM predictions ORDER BY timestamp DESC", conn)
        conn.close()
        return df
    
    def get_latest_data_by_party(self):
        """Get latest sentiment analysis by party."""
        conn = sqlite3.connect(self.db_path)
        df = pd.read_sql_query('''
            SELECT party, sentiment, COUNT(*) as count, AVG(sentiment_score) as avg_score
            FROM scraped_data 
            GROUP BY party, sentiment
            ORDER BY party, sentiment
        ''', conn)
        conn.close()
        return df
    
    def clear_old_data(self, days=7):
        """Clear data older than specified days."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            DELETE FROM scraped_data 
            WHERE timestamp < datetime('now', '-{} days')
        '''.format(days))
        
        conn.commit()
        conn.close()
