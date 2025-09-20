"""
Data scraping and API integration for the Indian Election Outcome Predictor.
Handles Twitter/X scraping, news API calls, and fallback dummy data generation.
"""

import requests
import pandas as pd
from datetime import datetime, timedelta
import random
import time
import os
from dotenv import load_dotenv
import tweepy
import json

# Load environment variables
load_dotenv()

class DataScraper:
    def __init__(self):
        """Initialize the data scraper with API credentials."""
        self.twitter_bearer_token = os.getenv('TWITTER_BEARER_TOKEN')
        self.news_api_key = os.getenv('NEWS_API_KEY')
        
        # Party hashtags and keywords
        self.party_keywords = {
            'BJP': ['#BJP', '#ModiSarkar', '#NarendraModi', 'BJP', 'Modi'],
            'Congress': ['#Congress', '#RahulGandhi', '#INC', 'Congress', 'Rahul Gandhi'],
            'AAP': ['#AAP', '#ArvindKejriwal', '#AamAadmiParty', 'AAP', 'Kejriwal'],
            'TMC': ['#TMC', '#MamataBanerjee', '#AITC', 'TMC', 'Mamata'],
            'DMK': ['#DMK', '#MKStalin', 'DMK', 'Stalin'],
            'YSRCP': ['#YSRCP', '#JaganMohan', 'YSRCP', 'Jagan'],
        }
        
        # Initialize Twitter API client if credentials available
        self.twitter_client = None
        if self.twitter_bearer_token:
            try:
                self.twitter_client = tweepy.Client(bearer_token=self.twitter_bearer_token)
            except Exception as e:
                print(f"Twitter API initialization failed: {e}")
    
    def scrape_twitter_data(self, max_tweets=50):
        """Scrape Twitter data for political parties."""
        scraped_data = []
        
        if not self.twitter_client:
            print("Twitter API not available, using dummy data...")
            return self.generate_dummy_twitter_data(max_tweets)
        
        try:
            for party, keywords in self.party_keywords.items():
                for keyword in keywords[:2]:  # Limit to 2 keywords per party
                    try:
                        tweets = tweepy.Paginator(
                            self.twitter_client.search_recent_tweets,
                            query=f"{keyword} -is:retweet lang:en",
                            max_results=min(10, max_tweets // len(self.party_keywords)),
                            tweet_fields=['created_at', 'public_metrics']
                        ).flatten(limit=min(10, max_tweets // len(self.party_keywords)))
                        
                        for tweet in tweets:
                            scraped_data.append({
                                'text': tweet.text,
                                'party': party,
                                'source': 'twitter',
                                'timestamp': tweet.created_at.strftime('%Y-%m-%d %H:%M:%S')
                            })
                        
                        # Rate limiting
                        time.sleep(1)
                        
                    except Exception as e:
                        print(f"Error scraping {keyword}: {e}")
                        continue
                        
        except Exception as e:
            print(f"Twitter scraping failed: {e}")
            return self.generate_dummy_twitter_data(max_tweets)
        
        return scraped_data if scraped_data else self.generate_dummy_twitter_data(max_tweets)
    
    def scrape_news_data(self, max_articles=30):
        """Scrape news data using News API."""
        scraped_data = []
        
        if not self.news_api_key:
            print("News API not available, using dummy data...")
            return self.generate_dummy_news_data(max_articles)
        
        try:
            # Search for political news
            political_keywords = ['BJP', 'Congress', 'AAP', 'Indian politics', 'election']
            
            for keyword in political_keywords:
                url = f"https://newsapi.org/v2/everything"
                params = {
                    'q': keyword,
                    'language': 'en',
                    'sortBy': 'publishedAt',
                    'pageSize': max_articles // len(political_keywords),
                    'apiKey': self.news_api_key,
                    'from': (datetime.now() - timedelta(days=7)).strftime('%Y-%m-%d')
                }
                
                response = requests.get(url, params=params, timeout=10)
                
                if response.status_code == 200:
                    articles = response.json().get('articles', [])
                    
                    for article in articles:
                        # Determine party based on content
                        party = self.identify_party_from_text(article.get('title', '') + ' ' + article.get('description', ''))
                        
                        if party:
                            scraped_data.append({
                                'text': article.get('title', '') + '. ' + (article.get('description', '') or ''),
                                'party': party,
                                'source': 'news',
                                'timestamp': article.get('publishedAt', datetime.now().isoformat())
                            })
                
                time.sleep(0.5)  # Rate limiting
                
        except Exception as e:
            print(f"News scraping failed: {e}")
            return self.generate_dummy_news_data(max_articles)
        
        return scraped_data if scraped_data else self.generate_dummy_news_data(max_articles)
    
    def identify_party_from_text(self, text):
        """Identify political party from text content."""
        text_lower = text.lower()
        
        party_scores = {}
        for party, keywords in self.party_keywords.items():
            score = 0
            for keyword in keywords:
                if keyword.lower().replace('#', '') in text_lower:
                    score += 1
            party_scores[party] = score
        
        # Return party with highest score, or None if no matches
        if party_scores and max(party_scores.values()) > 0:
            return max(party_scores.keys(), key=party_scores.get)
        
        return None
    
    def generate_dummy_twitter_data(self, count=50):
        """Generate dummy Twitter data for testing."""
        dummy_tweets = [
            "Great infrastructure development by the current government! #Development",
            "Opposition needs to present better policies for the upcoming elections.",
            "Youth employment should be the top priority for all political parties.",
            "Digital India initiative has transformed government services significantly.",
            "Healthcare reforms are urgently needed across all states.",
            "Education policy changes are showing positive results in many regions.",
            "Economic growth figures look promising for the next quarter.",
            "Rural development programs need more focused implementation.",
            "Environmental policies should be given higher priority by all parties.",
            "Women's safety and empowerment remain critical election issues."
        ]
        
        parties = list(self.party_keywords.keys())
        sources = ['twitter']
        
        scraped_data = []
        for i in range(count):
            scraped_data.append({
                'text': random.choice(dummy_tweets) + f" #{random.choice(['Politics', 'India', 'Election2024'])}",
                'party': random.choice(parties),
                'source': random.choice(sources),
                'timestamp': (datetime.now() - timedelta(hours=random.randint(1, 48))).strftime('%Y-%m-%d %H:%M:%S')
            })
        
        return scraped_data
    
    def generate_dummy_news_data(self, count=30):
        """Generate dummy news data for testing."""
        dummy_headlines = [
            "Political party announces new economic reform package",
            "Opposition criticizes government's handling of unemployment",
            "New infrastructure projects launched in rural areas",
            "Education minister discusses policy changes in parliament",
            "Healthcare budget allocation increases for next fiscal year",
            "Environmental protection measures announced by government",
            "Youth employment scheme shows positive results",
            "Agricultural reforms face mixed reactions from farmers",
            "Digital governance initiatives expand to more states",
            "Women's reservation bill gains momentum in parliament"
        ]
        
        parties = list(self.party_keywords.keys())
        
        scraped_data = []
        for i in range(count):
            scraped_data.append({
                'text': random.choice(dummy_headlines),
                'party': random.choice(parties),
                'source': 'news',
                'timestamp': (datetime.now() - timedelta(hours=random.randint(1, 72))).strftime('%Y-%m-%d %H:%M:%S')
            })
        
        return scraped_data
    
    def scrape_all_data(self, max_tweets=50, max_news=30):
        """Scrape data from all sources."""
        print("🔄 Starting data scraping...")
        
        all_data = []
        
        # Scrape Twitter data
        print("📱 Scraping Twitter data...")
        twitter_data = self.scrape_twitter_data(max_tweets)
        all_data.extend(twitter_data)
        
        # Scrape news data
        print("📰 Scraping news data...")
        news_data = self.scrape_news_data(max_news)
        all_data.extend(news_data)
        
        print(f"✅ Scraped {len(all_data)} total items")
        return all_data
