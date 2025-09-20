import { type NextRequest, NextResponse } from "next/server"
import { SentimentAnalyzer } from "@/lib/sentiment"

const analyzer = new SentimentAnalyzer()

export async function POST(request: NextRequest) {
  try {
    const { text, texts } = await request.json()

    if (text) {
      // Single text analysis
      const result = analyzer.analyzeSentiment(text)
      return NextResponse.json(result)
    } else if (texts && Array.isArray(texts)) {
      // Batch text analysis
      const results = texts.map((t) => ({
        text: t,
        ...analyzer.analyzeSentiment(t),
      }))
      return NextResponse.json(results)
    } else {
      return NextResponse.json({ error: "No text provided" }, { status: 400 })
    }
  } catch (error) {
    console.error("Error analyzing sentiment:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
