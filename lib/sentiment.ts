export interface SentimentResult {
  sentiment: "positive" | "neutral" | "negative"
  score: number
}

export class SentimentAnalyzer {
  private positiveWords: string[]
  private negativeWords: string[]

  constructor() {
    // Simplified word lists for sentiment analysis
    this.positiveWords = [
      "good",
      "great",
      "excellent",
      "amazing",
      "wonderful",
      "fantastic",
      "awesome",
      "brilliant",
      "outstanding",
      "impressive",
      "successful",
      "effective",
      "beneficial",
      "positive",
      "strong",
      "powerful",
      "reliable",
      "trustworthy",
      "honest",
      "development",
      "progress",
      "growth",
      "improvement",
      "reform",
      "innovation",
    ]

    this.negativeWords = [
      "bad",
      "terrible",
      "awful",
      "horrible",
      "disappointing",
      "failed",
      "failure",
      "corrupt",
      "dishonest",
      "unreliable",
      "weak",
      "ineffective",
      "poor",
      "negative",
      "decline",
      "crisis",
      "problem",
      "issue",
      "concern",
      "unemployment",
      "inflation",
      "recession",
      "scandal",
      "controversy",
    ]
  }

  analyzeSentiment(text: string): SentimentResult {
    const words = text.toLowerCase().split(/\W+/)
    let positiveScore = 0
    let negativeScore = 0

    words.forEach((word) => {
      if (this.positiveWords.includes(word)) {
        positiveScore += 1
      }
      if (this.negativeWords.includes(word)) {
        negativeScore += 1
      }
    })

    const totalScore = positiveScore - negativeScore
    const normalizedScore = Math.max(-1, Math.min(1, totalScore / Math.max(1, words.length / 10)))

    let sentiment: "positive" | "neutral" | "negative"
    if (normalizedScore > 0.1) {
      sentiment = "positive"
    } else if (normalizedScore < -0.1) {
      sentiment = "negative"
    } else {
      sentiment = "neutral"
    }

    return {
      sentiment,
      score: normalizedScore,
    }
  }
}
