"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Wifi, WifiOff, Clock, Settings } from "lucide-react"

interface RealTimeStatusProps {
  lastUpdate: Date | null
  isLoading: boolean
  apiStatus?: {
    twitter: boolean
    news: boolean
    fallbackMode: boolean
  }
  onRefresh: () => void
}

export function RealTimeStatus({ lastUpdate, isLoading, apiStatus, onRefresh }: RealTimeStatusProps) {
  const [timeAgo, setTimeAgo] = useState<string>("")

  useEffect(() => {
    if (!lastUpdate) return

    const updateTimeAgo = () => {
      const now = new Date()
      const diff = now.getTime() - lastUpdate.getTime()
      const minutes = Math.floor(diff / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)

      if (minutes > 0) {
        setTimeAgo(`${minutes}m ${seconds}s ago`)
      } else {
        setTimeAgo(`${seconds}s ago`)
      }
    }

    updateTimeAgo()
    const interval = setInterval(updateTimeAgo, 1000)

    return () => clearInterval(interval)
  }, [lastUpdate])

  return (
    <Card className="border-l-4 border-l-primary">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {isLoading ? (
                <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
              ) : (
                <div className="w-2 h-2 bg-green-500 rounded-full" />
              )}
              <span className="text-sm font-medium">{isLoading ? "Updating..." : "Live Data"}</span>
            </div>

            {lastUpdate && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>Updated {timeAgo}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {apiStatus && (
              <div className="flex items-center gap-1">
                {apiStatus.fallbackMode ? (
                  <Badge variant="secondary" className="gap-1">
                    <WifiOff className="w-3 h-3" />
                    Demo Mode
                  </Badge>
                ) : (
                  <Badge variant="default" className="gap-1">
                    <Wifi className="w-3 h-3" />
                    Live APIs
                  </Badge>
                )}
              </div>
            )}

            <Button
              size="sm"
              variant="outline"
              onClick={onRefresh}
              disabled={isLoading}
              className="gap-1 bg-transparent"
            >
              <Settings className="w-3 h-3" />
              Refresh
            </Button>
          </div>
        </div>

        {apiStatus && (
          <div className="mt-3 pt-3 border-t">
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${apiStatus.twitter ? "bg-green-500" : "bg-gray-400"}`} />
                <span>Twitter API</span>
              </div>
              <div className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${apiStatus.news ? "bg-green-500" : "bg-gray-400"}`} />
                <span>News API</span>
              </div>
              {apiStatus.fallbackMode && (
                <span className="text-muted-foreground">Using sample data for demonstration</span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
