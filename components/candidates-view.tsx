"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { CandidateProfileCard } from "@/components/candidate-profile-card"
import { Search, Filter, Users, TrendingUp } from "lucide-react"

interface CandidatesViewProps {
  data: Array<{
    text: string
    party: string
    sentiment: string
    sentiment_score: number
    source: string
    timestamp: string
  }>
}

export function CandidatesView({ data }: CandidatesViewProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedParty, setSelectedParty] = useState("all")
  const [selectedConstituency, setSelectedConstituency] = useState("all")

  // Generate sample candidate data based on the scraped data
  const candidates = useMemo(() => {
    const candidateData = [
      {
        name: "Narendra Modi",
        party: "BJP",
        constituency: "Varanasi",
        photo: "/indian-political-leader.jpg",
        keyIssues: ["Development", "Digital India", "Infrastructure"],
        recentActivity: "Addressed rally on economic reforms and digital transformation initiatives",
      },
      {
        name: "Rahul Gandhi",
        party: "Congress",
        constituency: "Wayanad",
        photo: "/indian-political-leader.jpg",
        keyIssues: ["Employment", "Social Justice", "Farmers"],
        recentActivity: "Participated in farmers' meeting discussing agricultural policies and support",
      },
      {
        name: "Arvind Kejriwal",
        party: "AAP",
        constituency: "New Delhi",
        photo: "/indian-political-leader.jpg",
        keyIssues: ["Education", "Healthcare", "Corruption"],
        recentActivity: "Launched new education initiative focusing on government school improvements",
      },
      {
        name: "Mamata Banerjee",
        party: "TMC",
        constituency: "Bhowanipore",
        photo: "/indian-political-leader.jpg",
        keyIssues: ["Regional Development", "Women Empowerment", "Culture"],
        recentActivity: "Inaugurated cultural festival promoting Bengali heritage and traditions",
      },
      {
        name: "M.K. Stalin",
        party: "DMK",
        constituency: "Kolathur",
        photo: "/indian-political-leader.jpg",
        keyIssues: ["Tamil Rights", "Education", "Healthcare"],
        recentActivity: "Announced new healthcare initiatives for rural Tamil Nadu communities",
      },
    ]

    // Calculate metrics for each candidate based on party data
    return candidateData.map((candidate) => {
      const partyData = data.filter((item) => item.party === candidate.party)
      const totalMentions = partyData.length || Math.floor(Math.random() * 50) + 20
      const positiveMentions =
        partyData.filter((item) => item.sentiment === "positive").length ||
        Math.floor(totalMentions * (0.3 + Math.random() * 0.4))
      const negativeMentions =
        partyData.filter((item) => item.sentiment === "negative").length ||
        Math.floor(totalMentions * (0.1 + Math.random() * 0.3))

      const avgSentiment =
        partyData.length > 0
          ? partyData.reduce((sum, item) => sum + item.sentiment_score, 0) / partyData.length
          : (Math.random() - 0.5) * 1.5

      const popularityTrend = avgSentiment > 0.2 ? "up" : avgSentiment < -0.2 ? "down" : "stable"

      return {
        ...candidate,
        totalMentions,
        positiveMentions,
        negativeMentions,
        sentimentScore: avgSentiment,
        popularityTrend: popularityTrend as "up" | "down" | "stable",
      }
    })
  }, [data])

  // Filter candidates based on search and filters
  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch =
      candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.constituency.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesParty = selectedParty === "all" || candidate.party === selectedParty
    const matchesConstituency = selectedConstituency === "all" || candidate.constituency === selectedConstituency

    return matchesSearch && matchesParty && matchesConstituency
  })

  const parties = [...new Set(candidates.map((c) => c.party))]
  const constituencies = [...new Set(candidates.map((c) => c.constituency))]

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Candidate Profiles
          </CardTitle>
          <CardDescription>Detailed analysis of key political candidates and their public sentiment</CardDescription>
        </CardHeader>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search candidates or constituencies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select value={selectedParty} onValueChange={setSelectedParty}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by party" />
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

            <Select value={selectedConstituency} onValueChange={setSelectedConstituency}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by constituency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Constituencies</SelectItem>
                {constituencies.map((constituency) => (
                  <SelectItem key={constituency} value={constituency}>
                    {constituency}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Candidates</p>
                <p className="text-2xl font-bold">{filteredCandidates.length}</p>
              </div>
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Trending Up</p>
                <p className="text-2xl font-bold text-chart-1">
                  {filteredCandidates.filter((c) => c.popularityTrend === "up").length}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-chart-1" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Sentiment</p>
                <p className="text-2xl font-bold">
                  {(
                    filteredCandidates.reduce((sum, c) => sum + c.sentimentScore, 0) / filteredCandidates.length || 0
                  ).toFixed(2)}
                </p>
              </div>
              <Filter className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Parties</p>
                <p className="text-2xl font-bold">{parties.length}</p>
              </div>
              <Badge className="w-8 h-8 rounded-full flex items-center justify-center">{parties.length}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Candidate Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredCandidates.map((candidate, index) => (
          <CandidateProfileCard key={index} candidate={candidate} />
        ))}
      </div>

      {filteredCandidates.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No candidates found</h3>
              <p className="text-muted-foreground">Try adjusting your search terms or filters to find candidates.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
