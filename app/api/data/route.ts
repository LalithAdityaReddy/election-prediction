import { type NextRequest, NextResponse } from "next/server"
import { ElectionDatabase } from "@/lib/database"
import { SentimentAnalyzer } from "@/lib/sentiment"

const db = new ElectionDatabase()
const analyzer = new SentimentAnalyzer()

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type")

    switch (type) {
      case "scraped":
        const scrapedData = await db.getAllScrapedData()
        return NextResponse.json(scrapedData)

      case "predictions":
        const predictions = await db.getPredictionHistory()
        return NextResponse.json(predictions)

      default:
        return NextResponse.json({ error: "Invalid type parameter" }, { status: 400 })
    }
  } catch (error) {
    console.error("Error fetching data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, data } = body

    switch (type) {
      case "scraped":
        // Analyze sentiment for each item
        const analyzedData = data.map((item: any) => {
          const sentimentResult = analyzer.analyzeSentiment(item.text)
          return {
            ...item,
            sentiment: sentimentResult.sentiment,
            sentiment_score: sentimentResult.score,
            timestamp: new Date().toISOString(),
          }
        })

        await db.insertScrapedData(analyzedData)
        return NextResponse.json({ success: true, count: analyzedData.length })

      case "prediction":
        await db.insertPrediction(data)
        return NextResponse.json({ success: true })

      default:
        return NextResponse.json({ error: "Invalid type parameter" }, { status: 400 })
    }
  } catch (error) {
    console.error("Error saving data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
