import { promises as fs } from "fs"
import path from "path"

export interface ScrapedData {
  id?: number
  text: string
  party: string
  sentiment: string
  sentiment_score: number
  source: string
  timestamp: string
}

export interface Prediction {
  id?: number
  predicted_party: string
  confidence_score: number
  total_mentions: number
  positive_mentions: number
  negative_mentions: number
  timestamp: string
}

export class ElectionDatabase {
  private dataPath: string
  private predictionsPath: string

  constructor() {
    this.dataPath = path.join(process.cwd(), "data", "scraped_data.json")
    this.predictionsPath = path.join(process.cwd(), "data", "predictions.json")
    this.initializeFiles()
  }

  private async initializeFiles() {
    try {
      const dataDir = path.join(process.cwd(), "data")
      await fs.mkdir(dataDir, { recursive: true })

      // Initialize scraped data file
      try {
        await fs.access(this.dataPath)
      } catch {
        await fs.writeFile(this.dataPath, JSON.stringify([]))
      }

      // Initialize predictions file
      try {
        await fs.access(this.predictionsPath)
      } catch {
        await fs.writeFile(this.predictionsPath, JSON.stringify([]))
      }
    } catch (error) {
      console.error("Error initializing database files:", error)
    }
  }

  async insertScrapedData(data: ScrapedData[]): Promise<void> {
    try {
      const existingData = await this.getAllScrapedData()
      const newData = data.map((item, index) => ({
        ...item,
        id: existingData.length + index + 1,
      }))

      const updatedData = [...existingData, ...newData]
      await fs.writeFile(this.dataPath, JSON.stringify(updatedData, null, 2))
    } catch (error) {
      console.error("Error inserting scraped data:", error)
      throw error
    }
  }

  async getAllScrapedData(): Promise<ScrapedData[]> {
    try {
      const data = await fs.readFile(this.dataPath, "utf-8")
      return JSON.parse(data)
    } catch (error) {
      console.error("Error reading scraped data:", error)
      return []
    }
  }

  async insertPrediction(prediction: Omit<Prediction, "id">): Promise<void> {
    try {
      const existingPredictions = await this.getPredictionHistory()
      const newPrediction = {
        ...prediction,
        id: existingPredictions.length + 1,
      }

      const updatedPredictions = [...existingPredictions, newPrediction]
      await fs.writeFile(this.predictionsPath, JSON.stringify(updatedPredictions, null, 2))
    } catch (error) {
      console.error("Error inserting prediction:", error)
      throw error
    }
  }

  async getPredictionHistory(): Promise<Prediction[]> {
    try {
      const data = await fs.readFile(this.predictionsPath, "utf-8")
      return JSON.parse(data)
    } catch (error) {
      console.error("Error reading prediction history:", error)
      return []
    }
  }

  async clearOldData(daysToKeep = 30): Promise<void> {
    try {
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep)

      const scrapedData = await this.getAllScrapedData()
      const filteredData = scrapedData.filter((item) => new Date(item.timestamp) > cutoffDate)

      await fs.writeFile(this.dataPath, JSON.stringify(filteredData, null, 2))
    } catch (error) {
      console.error("Error clearing old data:", error)
      throw error
    }
  }
}
