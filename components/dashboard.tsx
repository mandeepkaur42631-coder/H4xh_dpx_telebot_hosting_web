"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { LogOut, Plus, Upload, Zap } from "lucide-react"
import BotCard from "./bot-card"
import UploadBotModal from "./upload-bot-modal"
import EditBotModal from "./edit-bot-modal"
import {
  initializeBotSession,
  getBotSession,
  saveBotSession,
  deleteBotSession,
  getRunningDuration,
  checkAndRestartBots,
  type BotWithSession,
} from "@/lib/bot-manager"

interface Bot {
  id: string
  name: string
  username: string
  status: "running" | "stopped"
  code: string
  createdAt: string
}

interface DashboardProps {
  onLogout: () => void
}

export default function Dashboard({ onLogout }: DashboardProps) {
  const [bots, setBots] = useState<BotWithSession[]>([])
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [editingBot, setEditingBot] = useState<BotWithSession | null>(null)
  const [accessCode, setAccessCode] = useState("")
  const [loading, setLoading] = useState<string | null>(null)

  useEffect(() => {
    const code = localStorage.getItem("userAccessCode") || ""
    setAccessCode(code)
    const savedBots = localStorage.getItem("userBots")
    if (savedBots) {
      try {
        const parsedBots: Bot[] = JSON.parse(savedBots)

        // Check for bots that need auto-restart
        const botsToRestart = checkAndRestartBots()

        const botsWithSessions: BotWithSession[] = parsedBots.map((bot) => {
          const session = getBotSession(bot.id)
          return {
            ...bot,
            sessionStartTime: session?.startTime,
            nextRestartTime: session?.restartTime,
            runningDuration: session ? getRunningDuration(session.startTime) : undefined,
          }
        })

        setBots(botsWithSessions)
        console.log("[v0] Loaded bots from storage:", botsWithSessions.length)
        console.log("[v0] Bots needing restart:", botsToRestart)
      } catch (e) {
        console.error("[v0] Failed to parse bots:", e)
      }
    }
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setBots((prevBots) =>
        prevBots.map((bot) => ({
          ...bot,
          runningDuration: bot.sessionStartTime ? getRunningDuration(bot.sessionStartTime) : undefined,
        })),
      )
    }, 60000) // Update every minute

    return () => clearInterval(interval)
  }, [])

  const saveBots = (updatedBots: BotWithSession[]) => {
    const botsToSave = updatedBots.map(({ sessionStartTime, nextRestartTime, runningDuration, ...bot }) => bot)
    setBots(updatedBots)
    localStorage.setItem("userBots", JSON.stringify(botsToSave))
    console.log("[v0] Bots saved to storage")
  }

  const handleAddBot = (botData: { name: string; code: string; username: string }) => {
    const newBot: BotWithSession = {
      id: Date.now().toString(),
      name: botData.name,
      username: botData.username,
      status: "stopped",
      code: botData.code,
      createdAt: new Date().toISOString(),
    }
    saveBots([...bots, newBot])
    setShowUploadModal(false)
  }

  const handleUpdateBot = (updatedCode: string) => {
    if (!editingBot) return
    const updated = bots.map((bot) => (bot.id === editingBot.id ? { ...bot, code: updatedCode } : bot))
    saveBots(updated)
    setEditingBot(null)
  }

  const handleDeleteBot = (id: string) => {
    deleteBotSession(id)
    saveBots(bots.filter((bot) => bot.id !== id))
  }

  const handleToggleBot = async (id: string) => {
    const bot = bots.find((b) => b.id === id)
    if (!bot) return

    setLoading(id)
    try {
      if (bot.status === "stopped") {
        const response = await fetch("/api/bots/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            botId: id,
            code: bot.code,
            botName: bot.name,
            botUsername: bot.username,
          }),
        })

        if (response.ok) {
          const data = await response.json()
          const session = initializeBotSession(id)
          saveBotSession(session)

          const updated = bots.map((b) =>
            b.id === id
              ? {
                  ...b,
                  status: "running" as const,
                  sessionStartTime: session.startTime,
                  nextRestartTime: session.restartTime,
                  runningDuration: "0h 0m",
                }
              : b,
          )
          saveBots(updated)
          console.log("[v0] Bot started with 15-hour session:", bot.name, "PID:", data.pid)
        } else {
          const error = await response.json()
          console.error("[v0] Failed to start bot:", error.error)
        }
      } else {
        // Stop bot and clear session
        const response = await fetch("/api/bots/stop", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ botId: id, botName: bot.name }),
        })

        if (response.ok) {
          deleteBotSession(id)
          const updated = bots.map((b) =>
            b.id === id
              ? {
                  ...b,
                  status: "stopped" as const,
                  sessionStartTime: undefined,
                  nextRestartTime: undefined,
                  runningDuration: undefined,
                }
              : b,
          )
          saveBots(updated)
          console.log("[v0] Bot stopped:", bot.name)
        }
      }
    } catch (error) {
      console.error("[v0] Toggle error:", error)
    } finally {
      setLoading(null)
    }
  }

  const handleRestartBot = async (id: string) => {
    const bot = bots.find((b) => b.id === id)
    if (!bot) return

    setLoading(id)
    try {
      // Stop first
      await fetch("/api/bots/stop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ botId: id, botName: bot.name }),
      })

      const response = await fetch("/api/bots/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          botId: id,
          code: bot.code,
          botName: bot.name,
          botUsername: bot.username,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        const session = initializeBotSession(id)
        saveBotSession(session)

        const updated = bots.map((b) =>
          b.id === id
            ? {
                ...b,
                status: "running" as const,
                sessionStartTime: session.startTime,
                nextRestartTime: session.restartTime,
                runningDuration: "0h 0m",
              }
            : b,
        )
        saveBots(updated)
        console.log("[v0] Bot restarted with new 15-hour session:", bot.name, "PID:", data.pid)
      }
    } catch (error) {
      console.error("[v0] Restart error:", error)
    } finally {
      setLoading(null)
    }
  }

  const runningCount = bots.filter((b) => b.status === "running").length

  return (
    <div className="min-h-screen bg-background">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10">
        <header className="border-b border-border/50 bg-card/30 backdrop-blur-md sticky top-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">H4xh Dpx Telebot</h1>
                <p className="text-sm text-muted-foreground">Bot Hosting Control Panel</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Access Code</p>
                <p className="font-mono text-primary font-semibold">{accessCode}</p>
              </div>
              <Button
                onClick={onLogout}
                variant="outline"
                className="border-border text-foreground hover:bg-card bg-transparent"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="bg-card/50 border-border/50">
              <div className="p-6">
                <p className="text-muted-foreground text-sm mb-2">Total Bots</p>
                <p className="text-4xl font-bold text-primary">{bots.length}</p>
              </div>
            </Card>
            <Card className="bg-card/50 border-border/50">
              <div className="p-6">
                <p className="text-muted-foreground text-sm mb-2">Running</p>
                <p className="text-4xl font-bold text-accent">{runningCount}</p>
              </div>
            </Card>
            <Card className="bg-card/50 border-border/50">
              <div className="p-6">
                <p className="text-muted-foreground text-sm mb-2">Stopped</p>
                <p className="text-4xl font-bold text-destructive">{bots.length - runningCount}</p>
              </div>
            </Card>
          </div>

          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-foreground">Your Bots</h2>
            <Button
              onClick={() => setShowUploadModal(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Plus className="w-4 h-4 mr-2" />
              Upload Bot
            </Button>
          </div>

          {bots.length === 0 ? (
            <Card className="bg-card/50 border-border/50 border-dashed">
              <div className="p-12 text-center">
                <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">No bots uploaded yet</p>
                <Button onClick={() => setShowUploadModal(true)} className="bg-primary hover:bg-primary/90">
                  Upload Your First Bot
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bots.map((bot) => (
                <BotCard
                  key={bot.id}
                  bot={bot}
                  isLoading={loading === bot.id}
                  onToggle={() => handleToggleBot(bot.id)}
                  onRestart={() => handleRestartBot(bot.id)}
                  onEdit={() => setEditingBot(bot)}
                  onDelete={() => handleDeleteBot(bot.id)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {showUploadModal && <UploadBotModal onClose={() => setShowUploadModal(false)} onUpload={handleAddBot} />}

      {editingBot && <EditBotModal bot={editingBot} onClose={() => setEditingBot(null)} onSave={handleUpdateBot} />}
    </div>
  )
}
