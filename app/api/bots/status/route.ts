import { type NextRequest, NextResponse } from "next/server"

const runningProcesses = new Map<string, { process: any; startTime: number }>()

export async function GET(request: NextRequest) {
  try {
    const botId = request.nextUrl.searchParams.get("botId")

    if (!botId) {
      return NextResponse.json({ error: "Missing bot ID" }, { status: 400 })
    }

    const botProcess = runningProcesses.get(botId)
    const isRunning = botProcess ? !botProcess.process.killed : false
    const uptime = botProcess ? Date.now() - botProcess.startTime : 0

    return NextResponse.json(
      {
        botId,
        isRunning,
        uptime,
        pid: botProcess?.process.pid || null,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[v0] Status error:", error)
    return NextResponse.json({ error: "Failed to get status" }, { status: 500 })
  }
}
