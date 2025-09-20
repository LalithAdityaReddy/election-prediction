"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Download, RefreshCw, Filter } from "lucide-react"

interface LiveDataFeedProps {
  data: Array<{
    id?: number
    text: string
    party: string
    sentiment: string
    sentiment_score: number
    source: string
    timestamp: string
  }>
  onRefresh: () => void
}

export function LiveDataFeed({ data, onRefresh }: LiveDataFeedProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [partyFilter, setPartyFilter] = useState("all")
  const [sentimentFilter, setSentimentFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  // Get unique parties for filter
  const parties = useMemo(() => {
    const uniqueParties = [...new Set(data.map((item) => item.party))]
    return uniqueParties.sort()
  }, [data])

  // Filter data based on search and filters
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch =
        searchTerm === "" ||
        item.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.party.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesParty = partyFilter === "all" || item.party === partyFilter
      const matchesSentiment = sentimentFilter === "all" || item.sentiment === sentimentFilter

      return matchesSearch && matchesParty && matchesSentiment
    })
  }, [data, searchTerm, partyFilter, sentimentFilter])

  // Paginate filtered data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredData.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredData, currentPage])

  const totalPages = Math.ceil(filteredData.length / itemsPerPage)

  // Calculate sentiment counts
  const sentimentCounts = useMemo(() => {
    return filteredData.reduce(
      (acc, item) => {
        acc[item.sentiment] = (acc[item.sentiment] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )
  }, [filteredData])

  const downloadCSV = () => {
    const csvContent = [
      ["Text", "Party", "Sentiment", "Score", "Source", "Timestamp"],
      ...filteredData.map((item) => [
        `"${item.text.replace(/"/g, '""')}"`,
        item.party,
        item.sentiment,
        item.sentiment_score.toString(),
        item.source,
        item.timestamp,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `election_data_${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header with controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5" />
                Live Data Feed
              </CardTitle>
              <CardDescription>Real-time election mentions and sentiment analysis</CardDescription>
            </div>
            <Button onClick={onRefresh} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search in data..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={partyFilter} onValueChange={setPartyFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by Party" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Parties</SelectItem>
                {parties.map((party) => (
                  <SelectItem key={party} value={party}>
                    {party}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sentimentFilter} onValueChange={setSentimentFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by Sentiment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sentiments</SelectItem>
                <SelectItem value="positive">Positive</SelectItem>
                <SelectItem value="neutral">Neutral</SelectItem>
                <SelectItem value="negative">Negative</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold">{filteredData.length}</div>
              <div className="text-sm text-muted-foreground">Total Items</div>
            </div>
            <div className="text-center p-3 bg-chart-1/10 rounded-lg">
              <div className="text-2xl font-bold text-chart-1">{sentimentCounts.positive || 0}</div>
              <div className="text-sm text-muted-foreground">Positive</div>
            </div>
            <div className="text-center p-3 bg-chart-4/10 rounded-lg">
              <div className="text-2xl font-bold text-chart-4">{sentimentCounts.negative || 0}</div>
              <div className="text-sm text-muted-foreground">Negative</div>
            </div>
            <div className="text-center p-3 bg-chart-3/10 rounded-lg">
              <div className="text-2xl font-bold text-chart-3">{sentimentCounts.neutral || 0}</div>
              <div className="text-sm text-muted-foreground">Neutral</div>
            </div>
          </div>

          {/* Download button */}
          <div className="flex justify-end">
            <Button variant="outline" onClick={downloadCSV} className="gap-2 bg-transparent">
              <Download className="w-4 h-4" />
              Download CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Feed */}
      <div className="space-y-4">
        {paginatedData.map((item, index) => (
          <Card key={item.id || index} className="data-card">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-sm leading-relaxed mb-3">{item.text}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline">{item.party}</Badge>
                    <Badge className={`sentiment-${item.sentiment} border-0`} variant="secondary">
                      {item.sentiment}
                    </Badge>
                    <Badge variant="secondary">{item.source}</Badge>
                    <span className="text-xs text-muted-foreground">{new Date(item.timestamp).toLocaleString()}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-lg font-bold">{item.sentiment_score.toFixed(3)}</div>
                  <div className="text-xs text-muted-foreground">Sentiment Score</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {paginatedData.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No data found</h3>
              <p className="text-muted-foreground">Try adjusting your search terms or filters</p>
            </CardContent>
          </Card>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} results
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const page = i + 1
                      return (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(page)}
                          className="w-8 h-8 p-0"
                        >
                          {page}
                        </Button>
                      )
                    })}
                    {totalPages > 5 && (
                      <>
                        <span className="text-muted-foreground">...</span>
                        <Button
                          variant={currentPage === totalPages ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(totalPages)}
                          className="w-8 h-8 p-0"
                        >
                          {totalPages}
                        </Button>
                      </>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
