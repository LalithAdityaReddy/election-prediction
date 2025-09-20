"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"

interface SentimentChartProps {
  data: Array<{
    party: string
    sentiment: string
    sentiment_score: number
  }>
}

export function SentimentChart({ data }: SentimentChartProps) {
  // Process data for chart
  const chartData = data.reduce((acc: any[], item) => {
    const existingParty = acc.find((p) => p.party === item.party)

    if (existingParty) {
      existingParty[item.sentiment] = (existingParty[item.sentiment] || 0) + 1
    } else {
      acc.push({
        party: item.party,
        positive: item.sentiment === "positive" ? 1 : 0,
        neutral: item.sentiment === "neutral" ? 1 : 0,
        negative: item.sentiment === "negative" ? 1 : 0,
      })
    }

    return acc
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sentiment Distribution by Party</CardTitle>
        <CardDescription>Breakdown of positive, neutral, and negative mentions</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="party" className="text-xs fill-muted-foreground" />
            <YAxis className="text-xs fill-muted-foreground" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "6px",
              }}
            />
            <Legend />
            <Bar dataKey="positive" fill="hsl(var(--chart-1))" name="Positive" radius={[2, 2, 0, 0]} />
            <Bar dataKey="neutral" fill="hsl(var(--chart-3))" name="Neutral" radius={[2, 2, 0, 0]} />
            <Bar dataKey="negative" fill="hsl(var(--chart-4))" name="Negative" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
