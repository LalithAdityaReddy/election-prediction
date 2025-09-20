import { type NextRequest, NextResponse } from "next/server"
import { RealTimeDataScraper } from "@/lib/real-time-scraper"

export async function POST(request: NextRequest) {
  try {
    const {
      maxTweets = 20,
      maxNews = 15,
      maxSocial = 10,
      sources = ["twitter", "news", "social_media"],
    } = await request.json()

    // Initialize scraper with environment variables
    const scraper = new RealTimeDataScraper(
      {
        apiKey: process.env.TWITTER_API_KEY,
        apiSecret: process.env.TWITTER_API_SECRET,
        accessToken: process.env.TWITTER_ACCESS_TOKEN,
        accessTokenSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
      },
      {
        apiKey: process.env.NEWS_API_KEY,
      },
    )

    let scrapedData: any[] = []

    // Scrape based on requested sources
    if (sources.includes("all")) {
      scrapedData = await scraper.scrapeAllSources({
        maxTweets,
        maxNews,
        maxSocial,
      })
    } else {
      const promises = []

      if (sources.includes("twitter")) {
        promises.push(scraper.scrapeTwitterData(maxTweets))
      }
      if (sources.includes("news")) {
        promises.push(scraper.scrapeNewsData(maxNews))
      }
      if (sources.includes("social_media")) {
        promises.push(scraper.scrapeSocialMediaData(maxSocial))
      }

      const results = await Promise.all(promises)
      scrapedData = results.flat().sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    }

    return NextResponse.json({
      success: true,
      data: scrapedData,
      count: scrapedData.length,
      apiStatus: scraper.getAPIStatus(),
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error in enhanced scraping:", error)
    return NextResponse.json(
      {
        error: "Failed to scrape data",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  // Get API status without scraping
  const scraper = new RealTimeDataScraper(
    {
      apiKey: process.env.TWITTER_API_KEY,
      apiSecret: process.env.TWITTER_API_SECRET,
      accessToken: process.env.TWITTER_ACCESS_TOKEN,
      accessTokenSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
    },
    {
      apiKey: process.env.NEWS_API_KEY,
    },
  )

  return NextResponse.json({
    apiStatus: scraper.getAPIStatus(),
    hasRealAccess: scraper.hasRealAPIAccess(),
    timestamp: new Date().toISOString(),
  })
}
