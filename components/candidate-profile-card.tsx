"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, Users, MapPin } from "lucide-react"

interface CandidateProfileProps {
  candidate: {
    name: string
    party: string
    constituency: string
    photo?: string
    totalMentions: number
    positiveMentions: number
    negativeMentions: number
    sentimentScore: number
    popularityTrend: "up" | "down" | "stable"
    keyIssues: string[]
    recentActivity: string
  }
}

export function CandidateProfileCard({ candidate }: CandidateProfileProps) {
  const positivePercentage = (candidate.positiveMentions / candidate.totalMentions) * 100
  const negativePercentage = (candidate.negativeMentions / candidate.totalMentions) * 100

  const getPartyColor = (party: string) => {
    switch (party) {
      case "BJP":
        return "bg-orange-500"
      case "Congress":
        return "bg-blue-500"
      case "AAP":
        return "bg-blue-400"
      case "TMC":
        return "bg-green-600"
      case "DMK":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <Card className="candidate-card hover:shadow-lg transition-all duration-300">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={candidate.photo || "/placeholder.svg"} alt={candidate.name} />
              <AvatarFallback className="text-lg font-semibold">
                {candidate.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-xl">{candidate.name}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <MapPin className="w-4 h-4" />
                {candidate.constituency}
              </CardDescription>
              <Badge className={`mt-2 ${getPartyColor(candidate.party)} text-white`}>{candidate.party}</Badge>
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
              {candidate.popularityTrend === "up" && <TrendingUp className="w-4 h-4 text-chart-1" />}
              {candidate.popularityTrend === "down" && <TrendingDown className="w-4 h-4 text-chart-4" />}
              Trend
            </div>
            <div className="text-2xl font-bold">
              {candidate.sentimentScore > 0 ? "+" : ""}
              {candidate.sentimentScore.toFixed(2)}
            </div>
            <div className="text-xs text-muted-foreground">Sentiment Score</div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Mention Statistics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-muted-foreground">{candidate.totalMentions}</div>
            <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
              <Users className="w-3 h-3" />
              Total Mentions
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-chart-1">{candidate.positiveMentions}</div>
            <div className="text-xs text-muted-foreground">Positive</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-chart-4">{candidate.negativeMentions}</div>
            <div className="text-xs text-muted-foreground">Negative</div>
          </div>
        </div>

        {/* Sentiment Progress Bars */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Positive Sentiment</span>
            <span className="text-chart-1">{positivePercentage.toFixed(1)}%</span>
          </div>
          <Progress value={positivePercentage} className="h-2" />

          <div className="flex items-center justify-between text-sm">
            <span>Negative Sentiment</span>
            <span className="text-chart-4">{negativePercentage.toFixed(1)}%</span>
          </div>
          <Progress value={negativePercentage} className="h-2 [&>div]:bg-chart-4" />
        </div>

        {/* Key Issues */}
        <div>
          <h4 className="text-sm font-medium mb-2">Key Issues</h4>
          <div className="flex flex-wrap gap-1">
            {candidate.keyIssues.map((issue, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {issue}
              </Badge>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h4 className="text-sm font-medium mb-2">Recent Activity</h4>
          <p className="text-sm text-muted-foreground leading-relaxed">{candidate.recentActivity}</p>
        </div>
      </CardContent>
    </Card>
  )
}
