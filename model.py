"""
Sentiment analysis and prediction logic for the Indian Election Outcome Predictor.
Uses VADER sentiment analysis and simple prediction algorithms.
"""

import pandas as pd
import numpy as np
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from datetime import datetime
import re

class ElectionPredictor:
    def __init__(self):
        """Initialize the sentiment analyzer and prediction model."""
        self.analyzer = SentimentIntensityAnalyzer()
        self.parties = ['BJP', 'Congress', 'AAP', 'TMC', 'DMK', 'YSRCP', 'JDU', 'SP', 'BSP']
        
    def clean_text(self, text):
        """Clean and preprocess text for sentiment analysis."""
        # Remove URLs
        text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
        # Remove user mentions and hashtags for cleaner analysis
        text = re.sub(r'@\w+|#\w+', '', text)
        # Remove extra whitespace
        text = ' '.join(text.split())
        return text.strip()
    
    def analyze_sentiment(self, text):
        """Analyze sentiment of given text using VADER."""
        cleaned_text = self.clean_text(text)
        scores = self.analyzer.polarity_scores(cleaned_text)
        
        # Determine sentiment category
        if scores['compound'] >= 0.05:
            sentiment = 'positive'
        elif scores['compound'] <= -0.05:
            sentiment = 'negative'
        else:
            sentiment = 'neutral'
            
        return {
            'sentiment': sentiment,
            'compound_score': scores['compound'],
            'positive': scores['pos'],
            'negative': scores['neg'],
            'neutral': scores['neu']
        }
    
    def analyze_dataframe(self, df):
        """Analyze sentiment for entire dataframe."""
        results = []
        
        for _, row in df.iterrows():
            sentiment_result = self.analyze_sentiment(row['text'])
            results.append({
                'text': row['text'],
                'party': row['party'],
                'sentiment': sentiment_result['sentiment'],
                'sentiment_score': sentiment_result['compound_score'],
                'source': row.get('source', 'unknown'),
                'timestamp': row.get('timestamp', datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
            })
        
        return pd.DataFrame(results)
    
    def predict_leading_party(self, df):
        """Predict leading party based on sentiment analysis."""
        if df.empty:
            return None
        
        # Calculate sentiment metrics by party
        party_metrics = {}
        
        for party in df['party'].unique():
            party_data = df[df['party'] == party]
            
            total_mentions = len(party_data)
            positive_mentions = len(party_data[party_data['sentiment'] == 'positive'])
            negative_mentions = len(party_data[party_data['sentiment'] == 'negative'])
            neutral_mentions = len(party_data[party_data['sentiment'] == 'neutral'])
            
            # Calculate weighted score
            avg_sentiment_score = party_data['sentiment_score'].mean()
            positive_ratio = positive_mentions / total_mentions if total_mentions > 0 else 0
            
            # Combine average sentiment score with positive mention ratio
            confidence_score = (avg_sentiment_score * 0.6) + (positive_ratio * 0.4)
            
            party_metrics[party] = {
                'total_mentions': total_mentions,
                'positive_mentions': positive_mentions,
                'negative_mentions': negative_mentions,
                'neutral_mentions': neutral_mentions,
                'avg_sentiment_score': avg_sentiment_score,
                'positive_ratio': positive_ratio,
                'confidence_score': confidence_score
            }
        
        # Find party with highest confidence score
        if party_metrics:
            leading_party = max(party_metrics.keys(), key=lambda x: party_metrics[x]['confidence_score'])
            
            prediction_result = {
                'predicted_party': leading_party,
                'confidence_score': party_metrics[leading_party]['confidence_score'],
                'total_mentions': party_metrics[leading_party]['total_mentions'],
                'positive_mentions': party_metrics[leading_party]['positive_mentions'],
                'negative_mentions': party_metrics[leading_party]['negative_mentions'],
                'neutral_mentions': party_metrics[leading_party]['neutral_mentions'],
                'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                'all_party_metrics': party_metrics
            }
            
            return prediction_result
        
        return None
    
    def get_sentiment_distribution(self, df):
        """Get sentiment distribution for visualization."""
        if df.empty:
            return pd.DataFrame()
        
        sentiment_dist = df.groupby(['party', 'sentiment']).size().reset_index(name='count')
        return sentiment_dist
    
    def get_party_mentions(self, df):
        """Get party mention counts for visualization."""
        if df.empty:
            return pd.DataFrame()
        
        party_counts = df['party'].value_counts().reset_index()
        party_counts.columns = ['party', 'mentions']
        return party_counts
