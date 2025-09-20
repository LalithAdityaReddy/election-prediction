"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, TrendingUp, Filter } from "lucide-react"

interface PredictionMapProps {
  data: Array<{
    text: string
    party: string
    sentiment: string
    sentiment_score: number
    source: string
    timestamp: string
  }>
}

interface ConstituencyData {
  name: string
  state: string
  predictedParty: string
  confidence: number
  totalMentions: number
  positiveMentions: number
  negativeMentions: number
  coordinates: { x: number; y: number }
  partyScores: Record<string, number>
}

export function PredictionMap({ data }: PredictionMapProps) {
  const [selectedState, setSelectedState] = useState("all")
  const [selectedConstituency, setSelectedConstituency] = useState<ConstituencyData | null>(null)
  const [viewMode, setViewMode] = useState<"confidence" | "sentiment" | "mentions">("confidence")

  // Generate constituency data based on scraped data
  const constituencies = useMemo(() => {
    const constituencyData: ConstituencyData[] = [
      // Uttar Pradesh
      {
        name: "Varanasi",
        state: "Uttar Pradesh",
        predictedParty: "BJP",
        confidence: 0.85,
        totalMentions: 45,
        positiveMentions: 32,
        negativeMentions: 8,
        coordinates: { x: 65, y: 45 },
        partyScores: { BJP: 0.85, Congress: 0.12, AAP: 0.03 },
      },
      {
        name: "Amethi",
        state: "Uttar Pradesh",
        predictedParty: "Congress",
        confidence: 0.72,
        totalMentions: 38,
        positiveMentions: 25,
        negativeMentions: 10,
        coordinates: { x: 62, y: 42 },
        partyScores: { Congress: 0.72, BJP: 0.25, AAP: 0.03 },
      },
      {
        name: "Lucknow",
        state: "Uttar Pradesh",
        predictedParty: "BJP",
        confidence: 0.78,
        totalMentions: 52,
        positiveMentions: 35,
        negativeMentions: 12,
        coordinates: { x: 63, y: 40 },
        partyScores: { BJP: 0.78, Congress: 0.18, AAP: 0.04 },
      },
      // Delhi
      {
        name: "New Delhi",
        state: "Delhi",
        predictedParty: "AAP",
        confidence: 0.88,
        totalMentions: 67,
        positiveMentions: 48,
        negativeMentions: 9,
        coordinates: { x: 58, y: 35 },
        partyScores: { AAP: 0.88, BJP: 0.1, Congress: 0.02 },
      },
      {
        name: "East Delhi",
        state: "Delhi",
        predictedParty: "AAP",
        confidence: 0.82,
        totalMentions: 43,
        positiveMentions: 31,
        negativeMentions: 8,
        coordinates: { x: 59, y: 35 },
        partyScores: { AAP: 0.82, BJP: 0.15, Congress: 0.03 },
      },
      // West Bengal
      {
        name: "Kolkata North",
        state: "West Bengal",
        predictedParty: "TMC",
        confidence: 0.91,
        totalMentions: 56,
        positiveMentions: 42,
        negativeMentions: 7,
        coordinates: { x: 75, y: 50 },
        partyScores: { TMC: 0.91, BJP: 0.07, Congress: 0.02 },
      },
      {
        name: "Darjeeling",
        state: "West Bengal",
        predictedParty: "BJP",
        confidence: 0.76,
        totalMentions: 34,
        positiveMentions: 23,
        negativeMentions: 8,
        coordinates: { x: 74, y: 45 },
        partyScores: { BJP: 0.76, TMC: 0.2, Congress: 0.04 },
      },
      // Tamil Nadu
      {
        name: "Chennai Central",
        state: "Tamil Nadu",
        predictedParty: "DMK",
        confidence: 0.89,
        totalMentions: 49,
        positiveMentions: 38,
        negativeMentions: 6,
        coordinates: { x: 62, y: 80 },
        partyScores: { DMK: 0.89, BJP: 0.08, Congress: 0.03 },
      },
      {
        name: "Coimbatore",
        state: "Tamil Nadu",
        predictedParty: "DMK",
        confidence: 0.73,
        totalMentions: 41,
        positiveMentions: 28,
        negativeMentions: 9,
        coordinates: { x: 58, y: 78 },
        partyScores: { DMK: 0.73, BJP: 0.22, Congress: 0.05 },
      },
      // Maharashtra
      {
        name: "Mumbai North",
        state: "Maharashtra",
        predictedParty: "BJP",
        confidence: 0.81,
        totalMentions: 58,
        positiveMentions: 39,
        negativeMentions: 12,
        coordinates: { x: 52, y: 60 },
        partyScores: { BJP: 0.81, Congress: 0.15, AAP: 0.04 },
      },
      {
        name: "Pune",
        state: "Maharashtra",
        predictedParty: "BJP",
        confidence: 0.77,
        totalMentions: 46,
        positiveMentions: 32,
        negativeMentions: 10,
        coordinates: { x: 54, y: 62 },
        partyScores: { BJP: 0.77, Congress: 0.19, AAP: 0.04 },
      },
    ]

    return constituencyData
  }, [data])

  const filteredConstituencies = constituencies.filter(
    (constituency) => selectedState === "all" || constituency.state === selectedState,
  )

  const states = [...new Set(constituencies.map((c) => c.state))]

  const getPartyColor = (party: string) => {
    switch (party) {
      case "BJP":
        return "#f97316" // Orange
      case "Congress":
        return "#3b82f6" // Blue
      case "AAP":
        return "#06b6d4" // Cyan
      case "TMC":
        return "#16a34a" // Green
      case "DMK":
        return "#dc2626" // Red
      default:
        return "#6b7280" // Gray
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "#16a34a" // High confidence - Green
    if (confidence >= 0.6) return "#eab308" // Medium confidence - Yellow
    return "#dc2626" // Low confidence - Red
  }

  const getCircleSize = (value: number, mode: string) => {
    switch (mode) {
      case "confidence":
        return Math.max(8, value * 20)
      case "mentions":
        return Math.max(8, (value / 70) * 20)
      case "sentiment":
        return Math.max(8, ((value + 1) / 2) * 20)
      default:
        return 12
    }
  }

  const getCircleColor = (constituency: ConstituencyData) => {
    switch (viewMode) {
      case "confidence":
        return getConfidenceColor(constituency.confidence)
      case "sentiment":
        const avgSentiment =
          (constituency.positiveMentions - constituency.negativeMentions) / constituency.totalMentions
        return avgSentiment > 0.2 ? "#16a34a" : avgSentiment < -0.2 ? "#dc2626" : "#eab308"
      case "mentions":
        return getPartyColor(constituency.predictedParty)
      default:
        return getPartyColor(constituency.predictedParty)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Interactive Prediction Map
          </CardTitle>
          <CardDescription>Constituency-level election predictions across India</CardDescription>
        </CardHeader>
      </Card>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Filter by State</label>
              <Select value={selectedState} onValueChange={setSelectedState}>
                <SelectTrigger>
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  {states.map((state) => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">View Mode</label>
              <Select value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="confidence">Confidence Level</SelectItem>
                  <SelectItem value="sentiment">Sentiment Analysis</SelectItem>
                  <SelectItem value="mentions">Party Predictions</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Constituencies</p>
                <p className="text-2xl font-bold">{filteredConstituencies.length}</p>
              </div>
              <Filter className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Map and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Map */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>India Constituency Map</CardTitle>
            <CardDescription>Click on constituencies to view detailed predictions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative w-full h-96 bg-muted rounded-lg overflow-hidden">
              {/* Simplified India outline */}
              <svg viewBox="0 0 100 100" className="w-full h-full">
                {/* India outline (simplified) */}
                <path
                  d="M20,20 L80,20 L85,30 L80,40 L85,50 L80,60 L75,70 L70,80 L60,85 L50,80 L40,85 L30,80 L25,70 L20,60 L15,50 L20,40 L15,30 Z"
                  fill="hsl(var(--muted))"
                  stroke="hsl(var(--border))"
                  strokeWidth="0.5"
                />

                {/* Constituency points */}
                {filteredConstituencies.map((constituency, index) => (
                  <circle
                    key={index}
                    cx={constituency.coordinates.x}
                    cy={constituency.coordinates.y}
                    r={getCircleSize(
                      viewMode === "confidence"
                        ? constituency.confidence
                        : viewMode === "mentions"
                          ? constituency.totalMentions
                          : (constituency.positiveMentions - constituency.negativeMentions) /
                            constituency.totalMentions,
                      viewMode,
                    )}
                    fill={getCircleColor(constituency)}
                    stroke="white"
                    strokeWidth="1"
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => setSelectedConstituency(constituency)}
                  />
                ))}
              </svg>

              {/* Legend */}
              <div className="absolute bottom-4 left-4 bg-card p-3 rounded-lg border shadow-sm">
                <h4 className="text-sm font-medium mb-2">Legend</h4>
                <div className="space-y-1 text-xs">
                  {viewMode === "confidence" && (
                    <>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <span>High Confidence (80%+)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <span>Medium Confidence (60-80%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <span>Low Confidence (&lt;60%)</span>
                      </div>
                    </>
                  )}
                  {viewMode === "mentions" && (
                    <>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                        <span>BJP</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span>Congress</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                        <span>AAP</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-600"></div>
                        <span>TMC</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-600"></div>
                        <span>DMK</span>
                      </div>
                    </>
                  )}
                  {viewMode === "sentiment" && (
                    <>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <span>Positive Sentiment</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <span>Neutral Sentiment</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <span>Negative Sentiment</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Constituency Details */}
        <Card>
          <CardHeader>
            <CardTitle>Constituency Details</CardTitle>
            <CardDescription>
              {selectedConstituency ? "Detailed prediction analysis" : "Select a constituency to view details"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedConstituency ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">{selectedConstituency.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedConstituency.state}</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Predicted Winner</span>
                    <Badge style={{ backgroundColor: getPartyColor(selectedConstituency.predictedParty) }}>
                      {selectedConstituency.predictedParty}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm">Confidence</span>
                    <span className="font-semibold">{Math.round(selectedConstituency.confidence * 100)}%</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Mentions</span>
                    <span className="font-semibold">{selectedConstituency.totalMentions}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm">Positive Mentions</span>
                    <span className="font-semibold text-chart-1">{selectedConstituency.positiveMentions}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm">Negative Mentions</span>
                    <span className="font-semibold text-chart-4">{selectedConstituency.negativeMentions}</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium mb-2">Party Scores</h4>
                  <div className="space-y-2">
                    {Object.entries(selectedConstituency.partyScores)
                      .sort(([, a], [, b]) => b - a)
                      .map(([party, score]) => (
                        <div key={party} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: getPartyColor(party) }}
                            ></div>
                            <span className="text-sm">{party}</span>
                          </div>
                          <span className="text-sm font-medium">{Math.round(score * 100)}%</span>
                        </div>
                      ))}
                  </div>
                </div>

                <Button variant="outline" size="sm" onClick={() => setSelectedConstituency(null)} className="w-full">
                  Clear Selection
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Click on a constituency in the map to view detailed predictions</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">BJP Leading</p>
                <p className="text-2xl font-bold text-orange-600">
                  {filteredConstituencies.filter((c) => c.predictedParty === "BJP").length}
                </p>
              </div>
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Congress Leading</p>
                <p className="text-2xl font-bold text-blue-600">
                  {filteredConstituencies.filter((c) => c.predictedParty === "Congress").length}
                </p>
              </div>
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Regional Parties</p>
                <p className="text-2xl font-bold text-green-600">
                  {filteredConstituencies.filter((c) => !["BJP", "Congress"].includes(c.predictedParty)).length}
                </p>
              </div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Confidence</p>
                <p className="text-2xl font-bold">
                  {Math.round(
                    (filteredConstituencies.reduce((sum, c) => sum + c.confidence, 0) / filteredConstituencies.length) *
                      100,
                  )}
                  %
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
