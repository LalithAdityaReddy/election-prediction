"use client"

import { useState, useEffect, useCallback } from "react"

interface ScrapedData {
  id?: number
  text: string
  party: string
  sentiment: string
  sentiment_score: number
  source: string
  timestamp: string
  metadata?: any
}

interface UseRealTimeDataOptions {
  autoRefresh?: boolean
  refreshInterval?: number // in milliseconds
  maxItems?: number
}

export function useRealTimeData(options: UseRealTimeDataOptions = {}) {
  const {
    autoRefresh = false,
    refreshInterval = 300000, // 5 minutes
    maxItems = 100,
  } = options

  const [data, setData] = useState<ScrapedData[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [apiStatus, setApiStatus] = useState<any>(null)

  const fetchData = useCallback(
    async (sources: string[] = ["all"]) => {
      setIsLoading(true)
      setError(null)

      try {
        // Use enhanced scraping endpoint
        const response = await fetch("/api/scrape-enhanced", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            maxTweets: 20,
            maxNews: 15,
            maxSocial: 10,
            sources,
          }),
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const result = await response.json()

        if (result.success) {
          // Analyze sentiment for new data
          const analyzeResponse = await fetch("/api/data", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              type: "scraped",
              data: result.data,
            }),
          })

          if (analyzeResponse.ok) {
            // Fetch all data including the new items
            const allDataResponse = await fetch("/api/data?type=scraped")
            if (allDataResponse.ok) {
              const allData = await allDataResponse.json()
              setData(allData.slice(0, maxItems)) // Limit to maxItems
            }
          }

          setApiStatus(result.apiStatus)
          setLastUpdate(new Date())
        } else {
          throw new Error(result.error || "Failed to fetch data")
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error occurred")
        console.error("Error fetching real-time data:", err)
      } finally {
        setIsLoading(false)
      }
    },
    [maxItems],
  )

  const refreshData = useCallback(() => {
    return fetchData()
  }, [fetchData])

  // Auto-refresh functionality
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      const interval = setInterval(() => {
        if (!isLoading) {
          fetchData()
        }
      }, refreshInterval)

      return () => clearInterval(interval)
    }
  }, [autoRefresh, refreshInterval, isLoading, fetchData])

  // Initial data load
  useEffect(() => {
    fetchData()
  }, [fetchData])

  return {
    data,
    isLoading,
    error,
    lastUpdate,
    apiStatus,
    refreshData,
    fetchData,
  }
}
