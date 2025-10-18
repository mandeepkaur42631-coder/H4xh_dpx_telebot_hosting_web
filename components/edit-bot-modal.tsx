"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { X, Save } from "lucide-react"

interface Bot {
  id: string
  name: string
  username: string
  status: "running" | "stopped"
  code: string
  createdAt: string
}

interface EditBotModalProps {
  bot: Bot
  onClose: () => void
  onSave: (code: string) => void
}

export default function EditBotModal({ bot, onClose, onSave }: EditBotModalProps) {
  const [code, setCode] = useState(bot.code)
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    onSave(code)
    console.log("[v0] Bot code saved:", bot.name)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl bg-card border-border max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Edit Bot Code</h2>
            <p className="text-sm text-muted-foreground mt-1">@{bot.username}</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden p-6">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-full bg-background border border-border rounded-lg p-4 text-foreground font-mono text-sm resize-none focus:border-primary focus:ring-primary/20 focus:outline-none"
            placeholder="Enter your bot code here..."
            disabled={loading}
          />
        </div>

        <div className="p-6 border-t border-border flex gap-3">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 border-border text-foreground hover:bg-card bg-transparent"
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
            disabled={loading}
          >
            <Save className="w-4 h-4 mr-2" />
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </Card>
    </div>
  )
}
