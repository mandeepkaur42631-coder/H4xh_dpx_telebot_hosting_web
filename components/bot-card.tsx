"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play, Square, RotateCcw, Edit2, Trash2, BotIcon, Clock } from "lucide-react"

interface BotWithSession {
  id: string
  name: string
  username: string
  status: "running" | "stopped"
  code: string
  createdAt: string
  sessionStartTime?: number
  nextRestartTime?: number
  runningDuration?: string
}

interface BotCardProps {
  bot: BotWithSession
  isLoading?: boolean
  onToggle: () => void
  onRestart: () => void
  onEdit: () => void
  onDelete: () => void
}

export default function BotCard({ bot, isLoading = false, onToggle, onRestart, onEdit, onDelete }: BotCardProps) {
  const isRunning = bot.status === "running"
  const createdDate = new Date(bot.createdAt).toLocaleDateString()

  const getTimeUntilRestart = () => {
    if (!bot.nextRestartTime) return null
    const now = Date.now()
    const diff = bot.nextRestartTime - now
    if (diff <= 0) return "Restarting..."
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}h ${minutes}m`
  }

  const timeUntilRestart = getTimeUntilRestart()

  return (
    <Card className="bg-card/50 border-border/50 hover:border-primary/30 transition-all hover:shadow-lg">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3 flex-1">
            <div className={`p-2 rounded-lg ${isRunning ? "bg-accent/20" : "bg-muted/20"}`}>
              <BotIcon className={`w-5 h-5 ${isRunning ? "text-accent" : "text-muted-foreground"}`} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">{bot.name}</h3>
              <p className="text-sm text-primary font-mono truncate">@{bot.username}</p>
            </div>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
              isRunning ? "bg-accent/20 text-accent" : "bg-destructive/20 text-destructive"
            }`}
          >
            {isRunning ? "🟢 Running" : "🔴 Stopped"}
          </div>
        </div>

        <p className="text-xs text-muted-foreground mb-2">Created: {createdDate}</p>

        {isRunning && bot.runningDuration && (
          <div className="mb-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
            <div className="flex items-center gap-2 text-xs text-primary mb-1">
              <Clock className="w-3 h-3" />
              <span>Running: {bot.runningDuration}</span>
            </div>
            <div className="text-xs text-muted-foreground">Auto-restart in: {timeUntilRestart}</div>
          </div>
        )}

        <div className="flex gap-2 flex-wrap">
          <Button
            onClick={onToggle}
            disabled={isLoading}
            size="sm"
            className={`flex-1 ${
              isRunning
                ? "bg-destructive/20 hover:bg-destructive/30 text-destructive"
                : "bg-accent/20 hover:bg-accent/30 text-accent"
            }`}
          >
            {isLoading ? (
              <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin mr-1" />
            ) : isRunning ? (
              <Square className="w-3 h-3 mr-1" />
            ) : (
              <Play className="w-3 h-3 mr-1" />
            )}
            {isRunning ? "Stop" : "Run"}
          </Button>

          <Button
            onClick={onRestart}
            disabled={isLoading}
            size="sm"
            variant="outline"
            className="flex-1 border-border text-foreground hover:bg-card bg-transparent"
          >
            <RotateCcw className="w-3 h-3 mr-1" />
            Restart
          </Button>

          <Button
            onClick={onEdit}
            disabled={isLoading}
            size="sm"
            variant="outline"
            className="flex-1 border-border text-foreground hover:bg-card bg-transparent"
          >
            <Edit2 className="w-3 h-3 mr-1" />
            Edit
          </Button>

          <Button
            onClick={onDelete}
            disabled={isLoading}
            size="sm"
            variant="outline"
            className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10 bg-transparent"
          >
            <Trash2 className="w-3 h-3 mr-1" />
            Delete
          </Button>
        </div>
      </div>
    </Card>
  )
}
