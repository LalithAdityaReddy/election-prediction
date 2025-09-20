import type { ScrapedData } from "./database"
import { SentimentAnalyzer } from "./sentiment"

export interface PartyStats {
  party: string
  total_mentions: number
  positive_mentions: number
  negative_mentions: number
  neutral_mentions: number
  avg_sentiment_score: number
  positive_percentage: number
}

export interface SentimentDistribution {
  party: string
  sentiment: string
  count: number
}

export class ElectionPredictor {
  private analyzer: SentimentAnalyzer
  public readonly parties = ["BJP", "Congress", "AAP", "Regional Parties", "Others"]

  constructor() {
    this.analyzer = new SentimentAnalyzer()
  }

  analyzeDataframe(data: any[]): ScrapedData[] {
    return data.map((item) => {
      const sentimentResult = this.analyzer.analyzeSentiment(item.text)
      return {
        ...item,
        sentiment: sentimentResult.sentiment,
        sentiment_score: sentimentResult.score,
        timestamp: item.timestamp || new Date().toISOString(),
      }
    })
  }

  getPartyMentions(data: ScrapedData[]): PartyStats[] {
    const partyStats: Record<string, PartyStats> = {}

    data.forEach((item) => {
      if (!partyStats[item.party]) {
        partyStats[item.party] = {
          party: item.party,
          total_mentions: 0,
          positive_mentions: 0,
          negative_mentions: 0,
          neutral_mentions: 0,
          avg_sentiment_score: 0,
          positive_percentage: 0,
        }
      }

      const stats = partyStats[item.party]
      stats.total_mentions += 1

      if (item.sentiment === "positive") stats.positive_mentions += 1
      else if (item.sentiment === "negative") stats.negative_mentions += 1
      else stats.neutral_mentions += 1
    })

    // Calculate averages and percentages
    Object.values(partyStats).forEach((stats) => {
      const partyData = data.filter((item) => item.party === stats.party)
      stats.avg_sentiment_score = partyData.reduce((sum, item) => sum + item.sentiment_score, 0) / partyData.length
      stats.positive_percentage = (stats.positive_mentions / stats.total_mentions) * 100
    })

    return Object.values(partyStats).sort((a, b) => b.total_mentions - a.total_mentions)
  }

  getSentimentDistribution(data: ScrapedData[]): SentimentDistribution[] {
    const distribution: Record<string, Record<string, number>> = {}

    data.forEach((item) => {
      if (!distribution[item.party]) {
        distribution[item.party] = { positive: 0, neutral: 0, negative: 0 }
      }
      distribution[item.party][item.sentiment] += 1
    })

    const result: SentimentDistribution[] = []
    Object.keys(distribution).forEach((party) => {
      Object.keys(distribution[party]).forEach((sentiment) => {
        result.push({
          party,
          sentiment,
          count: distribution[party][sentiment],
        })
      })
    })

    return result
  }

  predictLeadingParty(data: ScrapedData[]) {
    if (data.length === 0) return null

    const partyStats = this.getPartyMentions(data)

    // Calculate weighted scores
    const scoredParties = partyStats.map((stats) => ({
      ...stats,
      weighted_score:
        (stats.positive_mentions * 2 + stats.neutral_mentions * 1 - stats.negative_mentions * 1) / stats.total_mentions,
    }))

    // Sort by weighted score
    scoredParties.sort((a, b) => b.weighted_score - a.weighted_score)

    const winner = scoredParties[0]
    const totalMentions = data.length
    const positiveMentions = data.filter((item) => item.sentiment === "positive").length
    const negativeMentions = data.filter((item) => item.sentiment === "negative").length

    // Calculate confidence
    const margin =
      scoredParties.length > 1 ? winner.weighted_score - scoredParties[1].weighted_score : winner.weighted_score
    const confidenceScore = Math.min(0.95, Math.max(0.5, 0.7 + margin * 0.2 + (totalMentions / 1000) * 0.1))

    return {
      predicted_party: winner.party,
      confidence_score: confidenceScore,
      total_mentions: totalMentions,
      positive_mentions: positiveMentions,
      negative_mentions: negativeMentions,
      party_breakdown: scoredParties,
    }
  }
}
