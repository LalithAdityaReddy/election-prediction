"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { RefreshCw, TrendingUp, Users, BarChart3, History, Loader2, UserCheck, Map, Settings } from "lucide-react"
import { PredictionCard } from "@/components/prediction-card"
import { SentimentChart } from "@/components/sentiment-chart"
import { PartyMentionsChart } from "@/components/party-mentions-chart"
import { LiveDataFeed } from "@/components/live-data-feed"
import { AnalyticsView } from "@/components/analytics-view"
import { HistoryView } from "@/components/history-view"
import { CandidatesView } from "@/components/candidates-view"
import { PredictionMap } from "@/components/prediction-map"
import { RealTimeStatus } from "@/components/real-time-status"
import { useRealTimeData } from "@/hooks/use-real-time-data"

interface PredictionData {
  predicted_party: string
  confidence_score: number
  total_mentions: number
  positive_mentions: number
  negative_mentions: number
  party_scores: Record<string, any>
}

interface ScrapedData {
  id?: number
  text: string
  party: string
  sentiment: string
  sentiment_score: number
  source: string
  timestamp: string
}

export default function ElectionDashboard() {
  const [prediction, setPrediction] = useState<PredictionData | null>(null)
  const [scrapedData, setScrapedData] = useState<ScrapedData[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null)
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(false)

  const {
    data: realTimeData,
    isLoading: realTimeLoading,
    lastUpdate: realTimeLastUpdate,
    apiStatus,
    refreshData: refreshRealTimeData,
  } = useRealTimeData({
    autoRefresh: autoRefreshEnabled,
    refreshInterval: 300000, // 5 minutes
    maxItems: 100,
  })

  useEffect(() => {
    if (realTimeData.length > 0) {
      setScrapedData(realTimeData)
      setLastRefresh(realTimeLastUpdate)
    }
  }, [realTimeData, realTimeLastUpdate])

  const loadInitialData = async () => {
    try {
      // Load sample data
      const sampleData = [
        {
          text: "BJP's infrastructure development is impressive and transforming rural areas",
          party: "BJP",
          sentiment: "positive",
          sentiment_score: 0.8,
          source: "twitter",
          timestamp: new Date().toISOString(),
        },
        {
          text: "Congress needs better economic policies to address current challenges",
          party: "Congress",
          sentiment: "neutral",
          sentiment_score: -0.2,
          source: "news",
          timestamp: new Date().toISOString(),
        },
        {
          text: "AAP's education reforms are working well in Delhi schools",
          party: "AAP",
          sentiment: "positive",
          sentiment_score: 0.6,
          source: "twitter",
          timestamp: new Date().toISOString(),
        },
      ]

      if (scrapedData.length === 0) {
        setScrapedData(sampleData)
      }

      // Generate prediction
      const predictionResponse = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: scrapedData.length > 0 ? scrapedData : sampleData }),
      })

      if (predictionResponse.ok) {
        const predictionData = await predictionResponse.json()
        setPrediction(predictionData)
      }
    } catch (error) {
      console.error("Error loading initial data:", error)
    }
  }

  const refreshData = async () => {
    setIsLoading(true)
    try {
      await refreshRealTimeData()

      // Generate new prediction with current data
      const predictionResponse = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: scrapedData }),
      })

      if (predictionResponse.ok) {
        const predictionData = await predictionResponse.json()
        setPrediction(predictionData)
      }

      setLastRefresh(new Date())
    } catch (error) {
      console.error("Error refreshing data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (scrapedData.length > 0) {
      const updatePrediction = async () => {
        try {
          const predictionResponse = await fetch("/api/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ data: scrapedData }),
          })

          if (predictionResponse.ok) {
            const predictionData = await predictionResponse.json()
            setPrediction(predictionData)
          }
        } catch (error) {
          console.error("Error updating prediction:", error)
        }
      }

      updatePrediction()
    }
  }, [scrapedData])

  useEffect(() => {
    loadInitialData()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold gradient-header">Indian Election Predictor</h1>
                <p className="text-sm text-muted-foreground">AI-Powered Political Analysis Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Auto-refresh</span>
                <Switch checked={autoRefreshEnabled} onCheckedChange={setAutoRefreshEnabled} />
              </div>

              {lastRefresh && (
                <div className="text-sm text-muted-foreground">Last updated: {lastRefresh.toLocaleTimeString()}</div>
              )}
              <Button onClick={refreshData} disabled={isLoading || realTimeLoading} className="gap-2">
                {isLoading || realTimeLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                Refresh Data
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <RealTimeStatus
            lastUpdate={realTimeLastUpdate || lastRefresh}
            isLoading={isLoading || realTimeLoading}
            apiStatus={apiStatus}
            onRefresh={refreshData}
          />
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="dashboard" className="gap-2">
              <TrendingUp className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="candidates" className="gap-2">
              <UserCheck className="w-4 h-4" />
              Candidates
            </TabsTrigger>
            <TabsTrigger value="maps" className="gap-2">
              <Map className="w-4 h-4" />
              Maps
            </TabsTrigger>
            <TabsTrigger value="live-data" className="gap-2">
              <Users className="w-4 h-4" />
              Live Data
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="w-4 h-4" />
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            {/* Prediction Card */}
            {prediction && <PredictionCard prediction={prediction} />}

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Mentions</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{prediction?.total_mentions || scrapedData.length}</div>
                  <p className="text-xs text-muted-foreground">Across all data sources</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Positive Sentiment</CardTitle>
                  <TrendingUp className="h-4 w-4 text-chart-1" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-chart-1">
                    {prediction?.positive_mentions || scrapedData.filter((d) => d.sentiment === "positive").length}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {prediction
                      ? Math.round((prediction.positive_mentions / prediction.total_mentions) * 100)
                      : scrapedData.length > 0
                        ? Math.round(
                            (scrapedData.filter((d) => d.sentiment === "positive").length / scrapedData.length) * 100,
                          )
                        : 0}
                    % of total
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Confidence Score</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {prediction ? Math.round(prediction.confidence_score * 100) : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground">Prediction reliability</p>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SentimentChart data={scrapedData} />
              <PartyMentionsChart data={scrapedData} />
            </div>

            {/* Recent Data Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Data Sample</CardTitle>
                <CardDescription>Latest mentions and sentiment analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {scrapedData.slice(0, 5).map((item, index) => (
                    <div key={index} className="data-card p-4 rounded-lg bg-card">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-sm leading-relaxed">{item.text}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">{item.party}</Badge>
                            <Badge className={`sentiment-${item.sentiment}`} variant="secondary">
                              {item.sentiment}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {item.source} • {new Date(item.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">{item.sentiment_score.toFixed(3)}</div>
                          <div className="text-xs text-muted-foreground">Score</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="candidates">
            <CandidatesView data={scrapedData} />
          </TabsContent>

          <TabsContent value="maps">
            <PredictionMap data={scrapedData} />
          </TabsContent>

          <TabsContent value="live-data">
            <LiveDataFeed data={scrapedData} onRefresh={refreshData} />
          </TabsContent>

          <TabsContent value="analytics">
            <AnalyticsView data={scrapedData} />
          </TabsContent>

          <TabsContent value="history">
            <HistoryView />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
