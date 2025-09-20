"use client"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, PieChartIcon, BarChart3, Users } from "lucide-react"

interface AnalyticsViewProps {
  data: Array<{
    text: string
    party: string
    sentiment: string
    sentiment_score: number
    source: string
    timestamp: string
  }>
}

export function AnalyticsView({ data }: AnalyticsViewProps) {
  // Process data for time series
  const timeSeriesData = useMemo(() => {
    const grouped = data.reduce(
      (acc, item) => {
        const date = new Date(item.timestamp).toDateString()
        if (!acc[date]) {
          acc[date] = { date, positive: 0, negative: 0, neutral: 0, total: 0 }
        }
        acc[date][item.sentiment as keyof (typeof acc)[string]]++
        acc[date].total++
        return acc
      },
      {} as Record<string, any>,
    )

    return Object.values(grouped).sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }, [data])

  // Process data for source distribution
  const sourceData = useMemo(() => {
    const sources = data.reduce(
      (acc, item) => {
        acc[item.source] = (acc[item.source] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    return Object.entries(sources).map(([source, count]) => ({
      source,
      count,
      percentage: Math.round((count / data.length) * 100),
    }))
  }, [data])

  // Party performance stats
  const partyStats = useMemo(() => {
    const stats = data.reduce(
      (acc, item) => {
        if (!acc[item.party]) {
          acc[item.party] = {
            party: item.party,
            total: 0,
            positive: 0,
            negative: 0,
            neutral: 0,
            avgScore: 0,
            scores: [],
          }
        }

        acc[item.party].total++
        acc[item.party][item.sentiment as keyof (typeof acc)[string]]++
        acc[item.party].scores.push(item.sentiment_score)

        return acc
      },
      {} as Record<string, any>,
    )

    return Object.values(stats)
      .map((stat: any) => ({
        ...stat,
        avgScore: stat.scores.reduce((sum: number, score: number) => sum + score, 0) / stat.scores.length,
        positivePercentage: Math.round((stat.positive / stat.total) * 100),
        stdDev: Math.sqrt(
          stat.scores.reduce((sum: number, score: number) => sum + Math.pow(score - stat.avgScore, 2), 0) /
            stat.scores.length,
        ),
      }))
      .sort((a, b) => b.total - a.total)
  }, [data])

  const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"]

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Advanced Analytics
          </CardTitle>
          <CardDescription>Deep insights into election sentiment trends and patterns</CardDescription>
        </CardHeader>
      </Card>

      {/* Time Series Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Sentiment Trends Over Time
          </CardTitle>
          <CardDescription>Daily sentiment patterns across all parties</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="date" className="text-xs fill-muted-foreground" tick={{ fontSize: 12 }} />
              <YAxis className="text-xs fill-muted-foreground" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                }}
              />
              <Line type="monotone" dataKey="positive" stroke="hsl(var(--chart-1))" strokeWidth={2} name="Positive" />
              <Line type="monotone" dataKey="neutral" stroke="hsl(var(--chart-3))" strokeWidth={2} name="Neutral" />
              <Line type="monotone" dataKey="negative" stroke="hsl(var(--chart-4))" strokeWidth={2} name="Negative" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Party Performance Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Party Performance Comparison
          </CardTitle>
          <CardDescription>Detailed statistics for each political party</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-medium">Party</th>
                  <th className="text-right p-2 font-medium">Total Mentions</th>
                  <th className="text-right p-2 font-medium">Avg Sentiment</th>
                  <th className="text-right p-2 font-medium">Positive %</th>
                  <th className="text-right p-2 font-medium">Std Dev</th>
                </tr>
              </thead>
              <tbody>
                {partyStats.map((stat, index) => (
                  <tr key={stat.party} className="border-b">
                    <td className="p-2 font-medium">{stat.party}</td>
                    <td className="p-2 text-right">{stat.total}</td>
                    <td className="p-2 text-right">
                      <span
                        className={
                          stat.avgScore > 0 ? "text-chart-1" : stat.avgScore < 0 ? "text-chart-4" : "text-chart-3"
                        }
                      >
                        {stat.avgScore.toFixed(3)}
                      </span>
                    </td>
                    <td className="p-2 text-right">
                      <span className="text-chart-1">{stat.positivePercentage}%</span>
                    </td>
                    <td className="p-2 text-right">{stat.stdDev.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Source Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="w-5 h-5" />
              Data Source Distribution
            </CardTitle>
            <CardDescription>Breakdown of data sources</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ source, percentage }) => `${source} (${percentage}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {sourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Source Statistics</CardTitle>
            <CardDescription>Detailed breakdown by source</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {sourceData.map((source, index) => (
                <div key={source.source} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="font-medium capitalize">{source.source}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{source.count}</div>
                    <div className="text-sm text-muted-foreground">{source.percentage}%</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
