import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, TrendingUp } from "lucide-react"

interface PredictionCardProps {
  prediction: {
    predicted_party: string
    confidence_score: number
    total_mentions: number
    positive_mentions: number
    negative_mentions: number
  }
}

export function PredictionCard({ prediction }: PredictionCardProps) {
  return (
    <Card className="prediction-card text-white border-0">
      <CardContent className="p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-medium text-white/80 mb-1">Predicted Leading Party</h2>
              <h1 className="text-4xl font-bold text-white mb-2">{prediction.predicted_party}</h1>
              <div className="flex items-center gap-2">
                <Badge className="bg-white/20 text-white border-white/30">
                  {Math.round(prediction.confidence_score * 100)}% Confidence
                </Badge>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-center gap-2 text-white/80 mb-2">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">Performance Metrics</span>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-white">+{prediction.positive_mentions}</div>
              <div className="text-sm text-white/80">Positive mentions</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
