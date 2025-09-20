import { type NextRequest, NextResponse } from "next/server"

interface ScrapeResult {
  text: string
  party: string
  source: string
  timestamp: string
}

export async function POST(request: NextRequest) {
  try {
    const { maxItems = 50 } = await request.json()

    // Generate sample data (in production, this would call real APIs)
    const sampleTexts = [
      "BJP's infrastructure development initiatives are showing great progress across the country",
      "Congress party needs to address the rising unemployment concerns effectively",
      "AAP's education reforms in Delhi have received positive feedback from parents",
      "The current government's digital India campaign is transforming rural connectivity",
      "Opposition parties are raising important questions about economic policies",
      "BJP's healthcare initiatives during the pandemic were commendable",
      "Congress should focus more on youth employment opportunities",
      "AAP's anti-corruption measures are setting new standards in governance",
      "The ruling party's foreign policy decisions have strengthened international relations",
      "Regional parties are playing crucial roles in state development projects",
    ]

    const parties = ["BJP", "Congress", "AAP", "Regional Parties"]
    const sources = ["twitter", "news", "social_media"]

    const scrapedData: ScrapeResult[] = []

    for (let i = 0; i < Math.min(maxItems, 20); i++) {
      const randomText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)]
      const randomParty = parties[Math.floor(Math.random() * parties.length)]
      const randomSource = sources[Math.floor(Math.random() * sources.length)]

      scrapedData.push({
        text: randomText,
        party: randomParty,
        source: randomSource,
        timestamp: new Date().toISOString(),
      })
    }

    return NextResponse.json({
      success: true,
      data: scrapedData,
      count: scrapedData.length,
    })
  } catch (error) {
    console.error("Error scraping data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
