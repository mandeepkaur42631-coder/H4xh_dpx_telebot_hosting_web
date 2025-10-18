"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { AlertCircle, Lock, Zap } from "lucide-react"

const VALID_ACCESS_CODES = ["DPX1432", "DPXBOT001", "DPXBOT002"]

interface LoginPageProps {
  onLoginSuccess: () => void
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [accessCode, setAccessCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 500))

    if (!accessCode.trim()) {
      setError("Please enter your access code")
      setLoading(false)
      return
    }

    if (VALID_ACCESS_CODES.includes(accessCode.toUpperCase())) {
      localStorage.setItem("botHostingToken", "authenticated")
      localStorage.setItem("userAccessCode", accessCode.toUpperCase())
      console.log("[v0] User logged in with code:", accessCode.toUpperCase())
      onLoginSuccess()
    } else {
      setError("Invalid access code. Please check and try again.")
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl"></div>
      </div>

      <Card className="w-full max-w-md relative z-10 bg-card/50 border-border/50 backdrop-blur-xl">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="p-2 bg-primary/20 rounded-lg">
                <Zap className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                H4xh Dpx
              </h1>
            </div>
            <p className="text-muted-foreground font-mono text-sm">Telebot Hosting Platform</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                <Lock className="w-4 h-4 inline mr-2" />
                Access Code
              </label>
              <Input
                type="password"
                placeholder="Enter your access code"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                className="bg-input border-border text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20"
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground mt-2">Example: DPX1432</p>
            </div>

            {error && (
              <div className="flex gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-lg">
                <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 rounded-lg transition-all"
            >
              {loading ? "Verifying..." : "Login"}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-sm text-muted-foreground text-center mb-3">Don't have an access code?</p>
            <a
              href="https://t.me/Dpx_army_ff_01"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center bg-card hover:bg-card/80 text-primary font-semibold py-2 rounded-lg transition-colors border border-border"
            >
              Buy Access Code
            </a>
          </div>

          <p className="text-xs text-muted-foreground text-center mt-4 font-mono">Contact: @Dpx_army_ff_01</p>
        </div>
      </Card>
    </div>
  )
}
