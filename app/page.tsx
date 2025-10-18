"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import LoginPage from "@/components/login-page"
import Dashboard from "@/components/dashboard"

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("botHostingToken")
    if (token) {
      setIsLoggedIn(true)
    }
    setLoading(false)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-cyan-400 font-mono">Initializing H4xh Dpx Telebot Hosting...</p>
        </div>
      </div>
    )
  }

  return isLoggedIn ? (
    <Dashboard
      onLogout={() => {
        localStorage.removeItem("botHostingToken")
        localStorage.removeItem("userAccessCode")
        setIsLoggedIn(false)
      }}
    />
  ) : (
    <LoginPage onLoginSuccess={() => setIsLoggedIn(true)} />
  )
}
