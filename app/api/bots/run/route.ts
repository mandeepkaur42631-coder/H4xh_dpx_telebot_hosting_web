import { type NextRequest, NextResponse } from "next/server"

// Store running bots in memory (in production, use a proper process manager)
const runningBots = new Map<string, { code: string; startTime: number }>()

export async function POST(request: NextRequest) {
  try {
    const { botId, code, botName } = await request.json()

    if (!botId || !code) {
      return NextResponse.json({ error: "Missing bot ID or code" }, { status: 400 })
    }

    // Store bot as running
    runningBots.set(botId, {
      code,
      startTime: Date.now(),
    })

    console.log(`[v0] Bot ${botName} (${botId}) started`)

    return NextResponse.json(
      {
        success: true,
        message: `Bot ${botName} is now running`,
        botId,
        startTime: new Date().toISOString(),
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[v0] Run error:", error)
    return NextResponse.json({ error: "Failed to run bot" }, { status: 500 })
  }
}
