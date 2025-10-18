"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { X, Upload, AlertCircle, CheckCircle } from "lucide-react"

interface UploadBotModalProps {
  onClose: () => void
  onUpload: (botData: { name: string; code: string; username: string }) => void
}

export default function UploadBotModal({ onClose, onUpload }: UploadBotModalProps) {
  const [botName, setBotName] = useState("")
  const [botUsername, setBotUsername] = useState("")
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [fileName, setFileName] = useState("")

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.name.endsWith(".py")) {
      setError("Only .py files are allowed")
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      setCode(content)
      setFileName(file.name)
      setError("")
      console.log("[v0] File loaded:", file.name)
    }
    reader.readAsText(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!botName.trim()) {
      setError("Bot name is required")
      return
    }

    if (!botUsername.trim()) {
      setError("Bot username is required")
      return
    }

    if (!code.trim()) {
      setError("Bot code is required")
      return
    }

    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))

    onUpload({
      name: botName,
      username: botUsername,
      code,
    })

    console.log("[v0] Bot uploaded:", botName)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-card border-border">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Upload New Bot</h2>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Bot Name</label>
              <Input
                type="text"
                placeholder="e.g., My Awesome Bot"
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Bot Username (Telegram)</label>
              <Input
                type="text"
                placeholder="e.g., my_awesome_bot"
                value={botUsername}
                onChange={(e) => setBotUsername(e.target.value)}
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground mt-1">Without the @ symbol</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Upload Python File (.py)</label>
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer bg-card/50">
                <input
                  type="file"
                  accept=".py"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  disabled={loading}
                />
                <label htmlFor="file-upload" className="cursor-pointer block">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-foreground">Click to upload or drag and drop</p>
                  <p className="text-xs text-muted-foreground">Python files only (.py)</p>
                </label>
              </div>
              {fileName && (
                <div className="flex items-center gap-2 mt-2 p-2 bg-accent/10 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-accent" />
                  <p className="text-sm text-accent">{fileName}</p>
                </div>
              )}
            </div>

            {code && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Code Preview</label>
                <div className="bg-background border border-border rounded-lg p-3 max-h-40 overflow-y-auto">
                  <pre className="text-xs text-muted-foreground font-mono whitespace-pre-wrap break-words">
                    {code.substring(0, 500)}
                    {code.length > 500 && "..."}
                  </pre>
                </div>
              </div>
            )}

            {error && (
              <div className="flex gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-lg">
                <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                onClick={onClose}
                variant="outline"
                className="flex-1 border-border text-foreground hover:bg-card bg-transparent"
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                disabled={loading || !code}
              >
                {loading ? "Uploading..." : "Upload Bot"}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  )
}
