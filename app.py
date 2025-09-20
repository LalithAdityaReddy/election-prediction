"""
Main Streamlit application for the Indian Election Outcome Predictor.
Features a modern dashboard with real-time predictions, sentiment analysis, and data visualization.
"""

import streamlit as st
import pandas as pd
import altair as alt
import numpy as np
from datetime import datetime, timedelta
import time
import os

# Import custom modules
from database import ElectionDatabase
from model import ElectionPredictor
from scraper import DataScraper

# Page configuration
st.set_page_config(
    page_title="🇮🇳 Indian Election Outcome Predictor",
    page_icon="🗳️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for better styling
st.markdown("""
<style>
    .main-header {
        font-size: 3rem;
        font-weight: bold;
        text-align: center;
        background: linear-gradient(90deg, #FF6B35, #F7931E, #FFD23F);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin-bottom: 2rem;
    }
    
    .metric-container {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 1rem;
        border-radius: 10px;
        color: white;
        text-align: center;
        margin: 0.5rem 0;
    }
    
    .prediction-card {
        background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
        padding: 2rem;
        border-radius: 15px;
        color: white;
        text-align: center;
        margin: 1rem 0;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    }
    
    .data-card {
        background: #f8f9fa;
        padding: 1.5rem;
        border-radius: 10px;
        border-left: 4px solid #007bff;
        margin: 1rem 0;
    }
    
    .sidebar-info {
        background: #e3f2fd;
        padding: 1rem;
        border-radius: 8px;
        margin: 1rem 0;
    }
    
    .stButton > button {
        background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 25px;
        padding: 0.5rem 2rem;
        font-weight: bold;
        transition: all 0.3s ease;
    }
    
    .stButton > button:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    }
</style>
""", unsafe_allow_html=True)

# Initialize session state
if 'last_refresh' not in st.session_state:
    st.session_state.last_refresh = None
if 'prediction_data' not in st.session_state:
    st.session_state.prediction_data = None
if 'scraped_data' not in st.session_state:
    st.session_state.scraped_data = None

# Initialize components
@st.cache_resource
def init_components():
    """Initialize database, predictor, and scraper components."""
    db = ElectionDatabase()
    predictor = ElectionPredictor()
    scraper = DataScraper()
    return db, predictor, scraper

db, predictor, scraper = init_components()

# Load initial data
@st.cache_data(ttl=300)  # Cache for 5 minutes
def load_sample_data():
    """Load sample data from CSV file."""
    try:
        if os.path.exists('data/dummy_election_data.csv'):
            df = pd.read_csv('data/dummy_election_data.csv')
            return df
        else:
            # Create sample data if file doesn't exist
            sample_data = {
                'text': [
                    "BJP's infrastructure development is impressive!",
                    "Congress needs better economic policies.",
                    "AAP's education reforms are working well.",
                    "Current government's digital initiatives are good.",
                    "Opposition should focus on healthcare issues."
                ],
                'party': ['BJP', 'Congress', 'AAP', 'BJP', 'Congress'],
                'sentiment': ['positive', 'neutral', 'positive', 'positive', 'neutral'],
                'source': ['twitter', 'news', 'twitter', 'news', 'twitter'],
                'timestamp': [datetime.now().strftime('%Y-%m-%d %H:%M:%S')] * 5
            }
            return pd.DataFrame(sample_data)
    except Exception as e:
        st.error(f"Error loading sample data: {e}")
        return pd.DataFrame()

# Main header
st.markdown('<h1 class="main-header">🇮🇳 Indian Election Outcome Predictor</h1>', unsafe_allow_html=True)

# Sidebar
with st.sidebar:
    st.markdown("### 📊 Dashboard Controls")
    
    # Refresh button
    if st.button("🔄 Refresh Data", key="refresh_main"):
        with st.spinner("Fetching latest data..."):
            try:
                # Scrape new data
                new_data = scraper.scrape_all_data(max_tweets=30, max_news=20)
                if new_data:
                    # Analyze sentiment
                    df_new = pd.DataFrame(new_data)
                    analyzed_data = predictor.analyze_dataframe(df_new)
                    
                    # Store in database
                    data_list = analyzed_data.to_dict('records')
                    db.insert_scraped_data(data_list)
                    
                    st.session_state.last_refresh = datetime.now()
                    st.session_state.scraped_data = analyzed_data
                    st.success("✅ Data refreshed successfully!")
                else:
                    st.warning("⚠️ No new data found")
            except Exception as e:
                st.error(f"❌ Error refreshing data: {e}")
    
    # Last refresh time
    if st.session_state.last_refresh:
        st.markdown(f"""
        <div class="sidebar-info">
            <strong>🕒 Last Updated:</strong><br>
            {st.session_state.last_refresh.strftime('%Y-%m-%d %H:%M:%S')}
        </div>
        """, unsafe_allow_html=True)
    
    # Data source info
    st.markdown("""
    <div class="sidebar-info">
        <strong>📡 Data Sources:</strong><br>
        • Twitter/X API<br>
        • News API<br>
        • Sample Dataset<br>
        <br>
        <strong>🤖 AI Model:</strong><br>
        VADER Sentiment Analysis
    </div>
    """, unsafe_allow_html=True)

# Main content tabs
tab1, tab2, tab3, tab4 = st.tabs(["📊 Dashboard", "📱 Live Data", "📈 Analytics", "📋 History"])

with tab1:
    st.markdown("### 🎯 Election Prediction Dashboard")
    
    # Load and analyze data
    sample_df = load_sample_data()
    all_data_df = db.get_all_scraped_data()
    
    # Combine sample data with scraped data
    if not all_data_df.empty:
        # Analyze sentiment for database data if not already done
        if 'sentiment' not in all_data_df.columns or all_data_df['sentiment'].isna().any():
            all_data_df = predictor.analyze_dataframe(all_data_df)
        display_df = all_data_df
    else:
        # Use sample data and analyze sentiment
        display_df = predictor.analyze_dataframe(sample_df)
    
    if not display_df.empty:
        # Generate prediction
        prediction = predictor.predict_leading_party(display_df)
        
        if prediction:
            # Store prediction in database
            db.insert_prediction(prediction)
            
            # Display prediction result
            col1, col2, col3 = st.columns([2, 1, 1])
            
            with col1:
                st.markdown(f"""
                <div class="prediction-card">
                    <h2>🏆 Predicted Leading Party</h2>
                    <h1 style="font-size: 3rem; margin: 1rem 0;">{prediction['predicted_party']}</h1>
                    <p style="font-size: 1.2rem;">Confidence Score: {prediction['confidence_score']:.2%}</p>
                </div>
                """, unsafe_allow_html=True)
            
            with col2:
                st.metric(
                    label="📊 Total Mentions",
                    value=prediction['total_mentions'],
                    delta=f"+{prediction['positive_mentions']} positive"
                )
                
            with col3:
                st.metric(
                    label="📈 Positive Ratio",
                    value=f"{(prediction['positive_mentions']/prediction['total_mentions']*100):.1f}%",
                    delta=f"-{prediction['negative_mentions']} negative"
                )
        
        # Visualizations
        st.markdown("### 📊 Data Visualizations")
        
        col1, col2 = st.columns(2)
        
        with col1:
            st.markdown("#### Sentiment Distribution by Party")
            sentiment_dist = predictor.get_sentiment_distribution(display_df)
            
            if not sentiment_dist.empty:
                chart = alt.Chart(sentiment_dist).mark_bar().encode(
                    x=alt.X('party:N', title='Political Party'),
                    y=alt.Y('count:Q', title='Number of Mentions'),
                    color=alt.Color('sentiment:N', 
                                  scale=alt.Scale(domain=['positive', 'neutral', 'negative'],
                                                range=['#2E8B57', '#FFD700', '#DC143C']),
                                  title='Sentiment'),
                    tooltip=['party:N', 'sentiment:N', 'count:Q']
                ).properties(
                    width=400,
                    height=300
                ).interactive()
                
                st.altair_chart(chart, use_container_width=True)
        
        with col2:
            st.markdown("#### Party Mentions Count")
            party_counts = predictor.get_party_mentions(display_df)
            
            if not party_counts.empty:
                chart = alt.Chart(party_counts).mark_bar(color='#667eea').encode(
                    x=alt.X('mentions:Q', title='Total Mentions'),
                    y=alt.Y('party:N', sort='-x', title='Political Party'),
                    tooltip=['party:N', 'mentions:Q']
                ).properties(
                    width=400,
                    height=300
                ).interactive()
                
                st.altair_chart(chart, use_container_width=True)
        
        # Recent data preview
        st.markdown("### 📋 Recent Data Sample")
        st.dataframe(
            display_df.head(10)[['text', 'party', 'sentiment', 'sentiment_score', 'source', 'timestamp']],
            use_container_width=True
        )
    
    else:
        st.warning("⚠️ No data available. Please refresh to load data.")

with tab2:
    st.markdown("### 📱 Live Data Feed")
    
    # Search and filter controls
    col1, col2, col3 = st.columns([2, 1, 1])
    
    with col1:
        search_term = st.text_input("🔍 Search in data", placeholder="Enter keywords...")
    
    with col2:
        party_filter = st.selectbox("🏛️ Filter by Party", 
                                   options=['All'] + list(predictor.parties))
    
    with col3:
        sentiment_filter = st.selectbox("😊 Filter by Sentiment", 
                                       options=['All', 'positive', 'neutral', 'negative'])
    
    # Get live data
    live_data = db.get_all_scraped_data()
    
    if not live_data.empty:
        # Apply filters
        filtered_data = live_data.copy()
        
        if search_term:
            filtered_data = filtered_data[
                filtered_data['text'].str.contains(search_term, case=False, na=False)
            ]
        
        if party_filter != 'All':
            filtered_data = filtered_data[filtered_data['party'] == party_filter]
        
        if sentiment_filter != 'All':
            filtered_data = filtered_data[filtered_data['sentiment'] == sentiment_filter]
        
        # Display metrics
        col1, col2, col3, col4 = st.columns(4)
        
        with col1:
            st.metric("📊 Total Items", len(filtered_data))
        with col2:
            positive_count = len(filtered_data[filtered_data['sentiment'] == 'positive'])
            st.metric("😊 Positive", positive_count)
        with col3:
            negative_count = len(filtered_data[filtered_data['sentiment'] == 'negative'])
            st.metric("😞 Negative", negative_count)
        with col4:
            neutral_count = len(filtered_data[filtered_data['sentiment'] == 'neutral'])
            st.metric("😐 Neutral", neutral_count)
        
        # Paginated display
        items_per_page = 20
        total_pages = max(1, len(filtered_data) // items_per_page + (1 if len(filtered_data) % items_per_page > 0 else 0))
        
        page = st.selectbox("📄 Page", range(1, total_pages + 1))
        start_idx = (page - 1) * items_per_page
        end_idx = start_idx + items_per_page
        
        page_data = filtered_data.iloc[start_idx:end_idx]
        
        # Display data cards
        for _, row in page_data.iterrows():
            sentiment_color = {
                'positive': '#2E8B57',
                'negative': '#DC143C',
                'neutral': '#FFD700'
            }.get(row['sentiment'], '#666666')
            
            st.markdown(f"""
            <div class="data-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <span style="background: {sentiment_color}; color: white; padding: 0.2rem 0.8rem; border-radius: 15px; font-size: 0.8rem;">
                        {row['sentiment'].upper()}
                    </span>
                    <span style="color: #666; font-size: 0.9rem;">{row['party']} • {row['source']} • {row['timestamp']}</span>
                </div>
                <p style="margin: 0; font-size: 1rem; line-height: 1.4;">{row['text']}</p>
                <div style="margin-top: 0.5rem; font-size: 0.8rem; color: #666;">
                    Sentiment Score: {row.get('sentiment_score', 0):.3f}
                </div>
            </div>
            """, unsafe_allow_html=True)
        
        # Download option
        if st.button("📥 Download Current Data as CSV"):
            csv = filtered_data.to_csv(index=False)
            st.download_button(
                label="💾 Download CSV",
                data=csv,
                file_name=f"election_data_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv",
                mime="text/csv"
            )
    
    else:
        st.info("📭 No live data available. Click 'Refresh Data' to fetch latest information.")

with tab3:
    st.markdown("### 📈 Advanced Analytics")
    
    analytics_data = db.get_all_scraped_data()
    
    if not analytics_data.empty:
        # Time series analysis
        st.markdown("#### 📅 Sentiment Trends Over Time")
        
        # Convert timestamp to datetime
        analytics_data['timestamp'] = pd.to_datetime(analytics_data['timestamp'])
        analytics_data['date'] = analytics_data['timestamp'].dt.date
        
        # Daily sentiment aggregation
        daily_sentiment = analytics_data.groupby(['date', 'party', 'sentiment']).size().reset_index(name='count')
        
        if not daily_sentiment.empty:
            chart = alt.Chart(daily_sentiment).mark_line(point=True).encode(
                x=alt.X('date:T', title='Date'),
                y=alt.Y('count:Q', title='Mention Count'),
                color=alt.Color('party:N', title='Party'),
                strokeDash=alt.StrokeDash('sentiment:N', title='Sentiment'),
                tooltip=['date:T', 'party:N', 'sentiment:N', 'count:Q']
            ).properties(
                width=700,
                height=400,
                title="Daily Sentiment Trends by Party"
            ).interactive()
            
            st.altair_chart(chart, use_container_width=True)
        
        # Party comparison
        st.markdown("#### 🏛️ Party Performance Comparison")
        
        party_stats = analytics_data.groupby('party').agg({
            'sentiment_score': ['mean', 'std', 'count'],
            'sentiment': lambda x: (x == 'positive').sum() / len(x) * 100
        }).round(3)
        
        party_stats.columns = ['Avg Sentiment Score', 'Score Std Dev', 'Total Mentions', 'Positive %']
        party_stats = party_stats.reset_index()
        
        st.dataframe(party_stats, use_container_width=True)
        
        # Source analysis
        st.markdown("#### 📡 Data Source Analysis")
        
        col1, col2 = st.columns(2)
        
        with col1:
            source_dist = analytics_data['source'].value_counts().reset_index()
            source_dist.columns = ['source', 'count']
            
            chart = alt.Chart(source_dist).mark_arc(innerRadius=50).encode(
                theta=alt.Theta('count:Q'),
                color=alt.Color('source:N', title='Source'),
                tooltip=['source:N', 'count:Q']
            ).properties(
                width=300,
                height=300,
                title="Data Distribution by Source"
            )
            
            st.altair_chart(chart, use_container_width=True)
        
        with col2:
            # Sentiment by source
            source_sentiment = analytics_data.groupby(['source', 'sentiment']).size().reset_index(name='count')
            
            chart = alt.Chart(source_sentiment).mark_bar().encode(
                x=alt.X('source:N', title='Source'),
                y=alt.Y('count:Q', title='Count'),
                color=alt.Color('sentiment:N', 
                              scale=alt.Scale(domain=['positive', 'neutral', 'negative'],
                                            range=['#2E8B57', '#FFD700', '#DC143C']),
                              title='Sentiment'),
                tooltip=['source:N', 'sentiment:N', 'count:Q']
            ).properties(
                width=300,
                height=300,
                title="Sentiment Distribution by Source"
            )
            
            st.altair_chart(chart, use_container_width=True)
    
    else:
        st.info("📊 No analytics data available. Please refresh data to see analytics.")

with tab4:
    st.markdown("### 📋 Prediction History")
    
    history_data = db.get_prediction_history()
    
    if not history_data.empty:
        # Display recent predictions
        st.markdown("#### 🕒 Recent Predictions")
        
        for _, row in history_data.head(10).iterrows():
            col1, col2, col3 = st.columns([2, 1, 1])
            
            with col1:
                st.markdown(f"""
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin: 0.5rem 0; border-left: 4px solid #007bff;">
                    <strong>🏆 {row['predicted_party']}</strong><br>
                    <small>📅 {row['timestamp']}</small>
                </div>
                """, unsafe_allow_html=True)
            
            with col2:
                st.metric("Confidence", f"{row['confidence_score']:.2%}")
            
            with col3:
                st.metric("Total Mentions", row['total_mentions'])
        
        # Historical trends
        st.markdown("#### 📈 Historical Prediction Trends")
        
        if len(history_data) > 1:
            history_data['timestamp'] = pd.to_datetime(history_data['timestamp'])
            
            # Party prediction frequency
            party_freq = history_data['predicted_party'].value_counts().reset_index()
            party_freq.columns = ['party', 'predictions']
            
            chart = alt.Chart(party_freq).mark_bar(color='#667eea').encode(
                x=alt.X('predictions:Q', title='Number of Predictions'),
                y=alt.Y('party:N', sort='-x', title='Party'),
                tooltip=['party:N', 'predictions:Q']
            ).properties(
                width=600,
                height=300,
                title="Historical Prediction Frequency by Party"
            )
            
            st.altair_chart(chart, use_container_width=True)
            
            # Confidence trends
            chart = alt.Chart(history_data).mark_line(point=True, color='#764ba2').encode(
                x=alt.X('timestamp:T', title='Date'),
                y=alt.Y('confidence_score:Q', title='Confidence Score', scale=alt.Scale(domain=[0, 1])),
                tooltip=['timestamp:T', 'predicted_party:N', 'confidence_score:Q']
            ).properties(
                width=600,
                height=300,
                title="Prediction Confidence Over Time"
            )
            
            st.altair_chart(chart, use_container_width=True)
        
        # Export history
        if st.button("📥 Export Prediction History"):
            csv = history_data.to_csv(index=False)
            st.download_button(
                label="💾 Download History CSV",
                data=csv,
                file_name=f"prediction_history_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv",
                mime="text/csv"
            )
    
    else:
        st.info("📋 No prediction history available. Make some predictions to see history here.")

# Footer
st.markdown("---")
st.markdown("""
<div style="text-align: center; color: #666; padding: 2rem;">
    <p>🇮🇳 <strong>Indian Election Outcome Predictor</strong> | Built with Streamlit & Python</p>
    <p>📊 Real-time sentiment analysis • 🤖 AI-powered predictions • 📈 Advanced analytics</p>
</div>
""", unsafe_allow_html=True)
