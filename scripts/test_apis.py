"""
Test script to verify API connections and data scraping functionality.
Helps diagnose issues with Twitter/X API and News API integrations.
"""

import sys
import os
from datetime import datetime

# Add parent directory to path to import modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from scraper import DataScraper
from model import ElectionPredictor

def test_twitter_api():
    """Test Twitter/X API connection."""
    print("🐦 Testing Twitter/X API...")
    
    scraper = DataScraper()
    
    if scraper.twitter_client:
        try:
            # Test with a small request
            test_data = scraper.scrape_twitter_data(max_tweets=5)
            
            if test_data:
                print(f"✅ Twitter API working! Retrieved {len(test_data)} tweets")
                print("📝 Sample tweet:")
                print(f"   Text: {test_data[0]['text'][:100]}...")
                print(f"   Party: {test_data[0]['party']}")
                print(f"   Source: {test_data[0]['source']}")
            else:
                print("⚠️ Twitter API connected but no data retrieved")
                
        except Exception as e:
            print(f"❌ Twitter API error: {e}")
    else:
        print("⚠️ Twitter API not configured (using dummy data)")

def test_news_api():
    """Test News API connection."""
    print("\n📰 Testing News API...")
    
    scraper = DataScraper()
    
    if scraper.news_api_key:
        try:
            # Test with a small request
            test_data = scraper.scrape_news_data(max_articles=5)
            
            if test_data:
                print(f"✅ News API working! Retrieved {len(test_data)} articles")
                print("📝 Sample article:")
                print(f"   Text: {test_data[0]['text'][:100]}...")
                print(f"   Party: {test_data[0]['party']}")
                print(f"   Source: {test_data[0]['source']}")
            else:
                print("⚠️ News API connected but no data retrieved")
                
        except Exception as e:
            print(f"❌ News API error: {e}")
    else:
        print("⚠️ News API not configured (using dummy data)")

def test_sentiment_analysis():
    """Test sentiment analysis functionality."""
    print("\n🤖 Testing Sentiment Analysis...")
    
    predictor = ElectionPredictor()
    
    test_texts = [
        "BJP's infrastructure development is amazing!",
        "Congress needs better economic policies.",
        "AAP's education reforms are disappointing.",
        "The current government is doing okay."
    ]
    
    print("📊 Sentiment Analysis Results:")
    for text in test_texts:
        result = predictor.analyze_sentiment(text)
        print(f"   Text: {text[:50]}...")
        print(f"   Sentiment: {result['sentiment']} (Score: {result['compound_score']:.3f})")
        print()

def test_full_pipeline():
    """Test the complete data pipeline."""
    print("\n🔄 Testing Full Data Pipeline...")
    
    scraper = DataScraper()
    predictor = ElectionPredictor()
    
    try:
        # Scrape small amount of data
        print("1. Scraping data...")
        data = scraper.scrape_all_data(max_tweets=10, max_news=5)
        print(f"   ✅ Scraped {len(data)} items")
        
        # Convert to DataFrame
        print("2. Processing data...")
        import pandas as pd
        df = pd.DataFrame(data)
        
        # Analyze sentiment
        print("3. Analyzing sentiment...")
        analyzed_df = predictor.analyze_dataframe(df)
        print(f"   ✅ Analyzed {len(analyzed_df)} items")
        
        # Generate prediction
        print("4. Generating prediction...")
        prediction = predictor.predict_leading_party(analyzed_df)
        
        if prediction:
            print(f"   ✅ Prediction: {prediction['predicted_party']}")
            print(f"   📊 Confidence: {prediction['confidence_score']:.2%}")
            print(f"   📈 Total mentions: {prediction['total_mentions']}")
        else:
            print("   ⚠️ No prediction generated")
        
        print("\n🎉 Full pipeline test completed successfully!")
        
    except Exception as e:
        print(f"❌ Pipeline test failed: {e}")

def main():
    """Main test function."""
    print("🧪 Election Predictor API Test Suite")
    print("="*50)
    print(f"🕒 Test started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # Test individual components
    test_twitter_api()
    test_news_api()
    test_sentiment_analysis()
    test_full_pipeline()
    
    print("\n" + "="*50)
    print("✅ Test suite completed!")
    print("\n💡 Tips:")
    print("   - Add API keys to .env file for live data")
    print("   - Check firewall settings if APIs fail")
    print("   - Dummy data will be used if APIs are unavailable")

if __name__ == "__main__":
    main()
