"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface PartyMentionsChartProps {
  data: Array<{
    party: string
  }>
}

export function PartyMentionsChart({ data }: PartyMentionsChartProps) {
  // Process data for chart
  const chartData = data
    .reduce((acc: any[], item) => {
      const existingParty = acc.find((p) => p.party === item.party)

      if (existingParty) {
        existingParty.mentions += 1
      } else {
        acc.push({
          party: item.party,
          mentions: 1,
        })
      }

      return acc
    }, [])
    .sort((a, b) => b.mentions - a.mentions)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Party Mentions Count</CardTitle>
        <CardDescription>Total mentions across all data sources</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} layout="horizontal">
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis type="number" className="text-xs fill-muted-foreground" />
            <YAxis type="category" dataKey="party" className="text-xs fill-muted-foreground" width={80} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "6px",
              }}
            />
            <Bar dataKey="mentions" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
