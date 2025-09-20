"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { History, Download, Trophy, TrendingUp } from "lucide-react"

interface Prediction {
  id: number
  predicted_party: string
  confidence_score: number
  total_mentions: number
  positive_mentions: number
  negative_mentions: number
  timestamp: string
}

export function HistoryView() {
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadPredictionHistory()
  }, [])

  const loadPredictionHistory = async () => {
    try {
      const response = await fetch("/api/data?type=predictions")
      if (response.ok) {
        const data = await response.json()
        setPredictions(data)
      }
    } catch (error) {
      console.error("Error loading prediction history:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Process data for charts
  const confidenceTrend = predictions.map((p) => ({
    timestamp: new Date(p.timestamp).toLocaleDateString(),
    confidence: Math.round(p.confidence_score * 100),
    party: p.predicted_party,
  }))

  const partyFrequency = predictions.reduce(
    (acc, p) => {
      acc[p.predicted_party] = (acc[p.predicted_party] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const partyFrequencyData = Object.entries(partyFrequency)
    .map(([party, count]) => ({
      party,
      predictions: count,
    }))
    .sort((a, b) => b.predictions - a.predictions)

  const downloadHistory = () => {
    const csvContent = [
      ["Timestamp", "Predicted Party", "Confidence Score", "Total Mentions", "Positive Mentions", "Negative Mentions"],
      ...predictions.map((p) => [
        p.timestamp,
        p.predicted_party,
        p.confidence_score.toString(),
        p.total_mentions.toString(),
        p.positive_mentions.toString(),
        p.negative_mentions.toString(),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `prediction_history_${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Loading prediction history...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Prediction History
              </CardTitle>
              <CardDescription>Track prediction accuracy and trends over time</CardDescription>
            </div>
            {predictions.length > 0 && (
              <Button onClick={downloadHistory} variant="outline" className="gap-2 bg-transparent">
                <Download className="w-4 h-4" />
                Export History
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {predictions.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <History className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No prediction history</h3>
            <p className="text-muted-foreground">Make some predictions to see history here</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Recent Predictions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Recent Predictions
              </CardTitle>
              <CardDescription>Latest prediction results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {predictions
                  .slice(-10)
                  .reverse()
                  .map((prediction) => (
                    <div key={prediction.id} className="data-card p-4 rounded-lg bg-card">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                            <Trophy className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">{prediction.predicted_party}</h3>
                            <p className="text-sm text-muted-foreground">
                              {new Date(prediction.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-primary">
                              {Math.round(prediction.confidence_score * 100)}%
                            </div>
                            <div className="text-xs text-muted-foreground">Confidence</div>
                          </div>

                          <div className="text-center">
                            <div className="text-lg font-semibold">{prediction.total_mentions}</div>
                            <div className="text-xs text-muted-foreground">Total Mentions</div>
                          </div>

                          <div className="text-center">
                            <div className="text-lg font-semibold text-chart-1">+{prediction.positive_mentions}</div>
                            <div className="text-xs text-muted-foreground">Positive</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Historical Trends */}
          {predictions.length > 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Confidence Trends
                  </CardTitle>
                  <CardDescription>Prediction confidence over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={confidenceTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="timestamp" className="text-xs fill-muted-foreground" tick={{ fontSize: 12 }} />
                      <YAxis className="text-xs fill-muted-foreground" domain={[0, 100]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "6px",
                        }}
                        formatter={(value, name) => [`${value}%`, "Confidence"]}
                      />
                      <Line
                        type="monotone"
                        dataKey="confidence"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        dot={{ fill: "hsl(var(--primary))" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Party Prediction Frequency</CardTitle>
                  <CardDescription>How often each party was predicted to lead</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={partyFrequencyData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="party" className="text-xs fill-muted-foreground" tick={{ fontSize: 12 }} />
                      <YAxis className="text-xs fill-muted-foreground" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "6px",
                        }}
                      />
                      <Bar dataKey="predictions" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  )
}
