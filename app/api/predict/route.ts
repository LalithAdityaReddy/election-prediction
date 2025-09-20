import { type NextRequest, NextResponse } from "next/server"
import { ElectionDatabase, type ScrapedData } from "@/lib/database"
import { SentimentAnalyzer } from "@/lib/sentiment"

const db = new ElectionDatabase()
const analyzer = new SentimentAnalyzer()

interface PredictionResult {
  predicted_party: string
  confidence_score: number
  total_mentions: number
  positive_mentions: number
  negative_mentions: number
  party_scores: Record<
    string,
    {
      total: number
      positive: number
      negative: number
      neutral: number
      score: number
    }
  >
}

export async function POST(request: NextRequest) {
  try {
    const { data } = await request.json()

    // If no data provided, use existing scraped data
    let analysisData: ScrapedData[] = data
    if (!analysisData || analysisData.length === 0) {
      analysisData = await db.getAllScrapedData()
    }

    if (analysisData.length === 0) {
      return NextResponse.json({ error: "No data available for prediction" }, { status: 400 })
    }

    // Calculate party scores
    const partyScores: Record<
      string,
      {
        total: number
        positive: number
        negative: number
        neutral: number
        score: number
      }
    > = {}

    analysisData.forEach((item) => {
      if (!partyScores[item.party]) {
        partyScores[item.party] = {
          total: 0,
          positive: 0,
          negative: 0,
          neutral: 0,
          score: 0,
        }
      }

      partyScores[item.party].total += 1
      partyScores[item.party][item.sentiment as keyof (typeof partyScores)[string]] += 1
      partyScores[item.party].score += item.sentiment_score
    })

    // Calculate final scores and determine winner
    let bestParty = ""
    let bestScore = Number.NEGATIVE_INFINITY

    Object.keys(partyScores).forEach((party) => {
      const stats = partyScores[party]
      // Weighted score: positive mentions + average sentiment score
      const weightedScore = (stats.positive * 2 + stats.neutral * 1 - stats.negative * 1) / stats.total
      stats.score = weightedScore

      if (weightedScore > bestScore) {
        bestScore = weightedScore
        bestParty = party
      }
    })

    const totalMentions = analysisData.length
    const positiveMentions = analysisData.filter((item) => item.sentiment === "positive").length
    const negativeMentions = analysisData.filter((item) => item.sentiment === "negative").length

    // Calculate confidence based on data quality and margin
    const margin =
      bestScore -
      Math.max(
        ...Object.values(partyScores)
          .filter((stats) => stats !== partyScores[bestParty])
          .map((stats) => stats.score),
      )

    const confidenceScore = Math.min(0.95, Math.max(0.5, 0.7 + margin * 0.3 + (totalMentions / 1000) * 0.1))

    const prediction: PredictionResult = {
      predicted_party: bestParty,
      confidence_score: confidenceScore,
      total_mentions: totalMentions,
      positive_mentions: positiveMentions,
      negative_mentions: negativeMentions,
      party_scores: partyScores,
    }

    // Save prediction to database
    await db.insertPrediction({
      predicted_party: bestParty,
      confidence_score: confidenceScore,
      total_mentions: totalMentions,
      positive_mentions: positiveMentions,
      negative_mentions: negativeMentions,
      timestamp: new Date().toISOString(),
    })

    return NextResponse.json(prediction)
  } catch (error) {
    console.error("Error generating prediction:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
