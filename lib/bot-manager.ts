export interface BotSession {
  botId: string
  startTime: number
  restartTime: number
  isActive: boolean
}

export interface BotWithSession {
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

const FIFTEEN_HOURS_MS = 15 * 60 * 60 * 1000

export function initializeBotSession(botId: string): BotSession {
  const now = Date.now()
  return {
    botId,
    startTime: now,
    restartTime: now + FIFTEEN_HOURS_MS,
    isActive: true,
  }
}

export function getBotSession(botId: string): BotSession | null {
  const sessions = JSON.parse(localStorage.getItem("botSessions") || "{}")
  return sessions[botId] || null
}

export function saveBotSession(session: BotSession): void {
  const sessions = JSON.parse(localStorage.getItem("botSessions") || "{}")
  sessions[session.botId] = session
  localStorage.setItem("botSessions", JSON.stringify(sessions))
}

export function deleteBotSession(botId: string): void {
  const sessions = JSON.parse(localStorage.getItem("botSessions") || "{}")
  delete sessions[botId]
  localStorage.setItem("botSessions", JSON.stringify(sessions))
}

export function getRunningDuration(startTime: number): string {
  const now = Date.now()
  const diff = now - startTime
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  return `${hours}h ${minutes}m`
}

export function shouldAutoRestart(botId: string): boolean {
  const session = getBotSession(botId)
  if (!session) return false
  return Date.now() >= session.restartTime
}

export function checkAndRestartBots(): string[] {
  const sessions = JSON.parse(localStorage.getItem("botSessions") || "{}")
  const botsToRestart: string[] = []

  Object.values(sessions).forEach((session: any) => {
    if (Date.now() >= session.restartTime) {
      botsToRestart.push(session.botId)
    }
  })

  return botsToRestart
}
