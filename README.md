# 🇮🇳 Indian Election Outcome Predictor

A comprehensive real-time election prediction system that analyzes social media sentiment and news data to predict election outcomes using AI and machine learning.

## ✨ Features

- **Real-time Data Collection**: Scrapes Twitter/X and news APIs for latest political content
- **AI-Powered Sentiment Analysis**: Uses VADER sentiment analysis for accurate emotion detection
- **Interactive Dashboard**: Beautiful Streamlit interface with live charts and visualizations
- **Prediction Engine**: ML-based algorithm to predict leading political parties
- **Historical Tracking**: Complete history of predictions and data analysis
- **Mobile-Friendly**: Responsive design that works on all devices

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- pip package manager

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd indian-election-predictor
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   pip install -r requirements.txt
   \`\`\`

3. **Set up environment variables** (Optional for live data)
   \`\`\`bash
   cp .env.example .env
   # Edit .env with your API keys
   \`\`\`

4. **Run the application**
   \`\`\`bash
   streamlit run app.py
   \`\`\`

5. **Open your browser**
   Navigate to `http://localhost:8501`

## 📊 How It Works

### Data Collection
- **Twitter/X Integration**: Fetches tweets using party hashtags and keywords
- **News API**: Collects latest political news articles
- **Fallback Data**: Uses built-in sample dataset when APIs are unavailable

### Sentiment Analysis
- **VADER Algorithm**: Analyzes text sentiment (positive/negative/neutral)
- **Party Detection**: Automatically identifies political party mentions
- **Score Calculation**: Generates confidence scores for predictions

### Prediction Logic
- **Weighted Scoring**: Combines sentiment scores with mention frequency
- **Confidence Metrics**: Provides prediction confidence percentages
- **Historical Tracking**: Stores all predictions for trend analysis

## 🏗️ Project Structure

\`\`\`
├── app.py                 # Main Streamlit application
├── database.py           # SQLite database operations
├── model.py              # Sentiment analysis & prediction logic
├── scraper.py            # Data scraping & API integration
├── requirements.txt      # Python dependencies
├── data/
│   └── dummy_election_data.csv  # Sample dataset
├── .env.example          # Environment variables template
└── README.md            # This file
\`\`\`

## 🔧 Configuration

### API Keys (Optional)

For live data integration, obtain API keys from:

1. **Twitter/X API**: [developer.twitter.com](https://developer.twitter.com)
2. **News API**: [newsapi.org](https://newsapi.org)

Add them to your `.env` file:
\`\`\`env
TWITTER_BEARER_TOKEN=your_token_here
NEWS_API_KEY=your_key_here
\`\`\`

### Supported Political Parties

- BJP (Bharatiya Janata Party)
- Congress (Indian National Congress)
- AAP (Aam Aadmi Party)
- TMC (Trinamool Congress)
- DMK (Dravida Munnetra Kazhagam)
- YSRCP (YSR Congress Party)
- And more...

## 📱 Dashboard Features

### 📊 Main Dashboard
- Real-time prediction results
- Confidence scores and metrics
- Interactive sentiment charts
- Recent data preview

### 📱 Live Data Feed
- Search and filter functionality
- Paginated data display
- Sentiment color coding
- CSV export capability

### 📈 Advanced Analytics
- Time series sentiment trends
- Party performance comparison
- Data source analysis
- Statistical insights

### 📋 History Tracking
- Complete prediction history
- Historical trend analysis
- Confidence tracking over time
- Export functionality

## 🎨 UI Features

- **Modern Design**: Gradient backgrounds and smooth animations
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Interactive Charts**: Powered by Altair/Vega-Lite
- **Real-time Updates**: Live data refresh with loading indicators
- **Color-coded Sentiment**: Visual sentiment representation

## 🔒 Privacy & Ethics

- No personal data collection
- Public data sources only
- Transparent prediction methodology
- Open source codebase

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- VADER Sentiment Analysis
- Streamlit framework
- Twitter/X API
- News API
- Indian political data sources

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Check the documentation
- Review the FAQ section

---

**Built with ❤️ for Indian Democracy**
