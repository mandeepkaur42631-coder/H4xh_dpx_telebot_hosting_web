import { type NextRequest, NextResponse } from "next/server"
import { exec } from "child_process"
import { promisify } from "util"

const runningProcesses = new Map<string, { process: any; startTime: number }>()

const execAsync = promisify(exec)

export async function POST(request: NextRequest) {
  try {
    const { botId, botName } = await request.json()

    if (!botId) {
      return NextResponse.json({ error: "Missing bot ID" }, { status: 400 })
    }

    const botProcess = runningProcesses.get(botId)
    if (botProcess) {
      try {
        process.kill(-botProcess.process.pid)
        runningProcesses.delete(botId)
        console.log(`[v0] Bot ${botName} (${botId}) process killed`)
      } catch (err) {
        console.error(`[v0] Error killing process:`, err)
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: `Bot ${botName} has been stopped`,
        botId,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[v0] Stop error:", error)
    return NextResponse.json({ error: "Failed to stop bot" }, { status: 500 })
  }
}
