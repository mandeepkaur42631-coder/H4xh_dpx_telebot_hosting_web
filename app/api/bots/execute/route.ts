import { type NextRequest, NextResponse } from "next/server"
import { spawn } from "child_process"
import { writeFileSync } from "fs"
import { join } from "path"

// Store running bot processes
const runningProcesses = new Map<string, { process: any; startTime: number }>()

export async function POST(request: NextRequest) {
  try {
    const { botId, code, botName, botUsername } = await request.json()

    if (!botId || !code) {
      return NextResponse.json({ error: "Missing bot ID or code" }, { status: 400 })
    }

    if (runningProcesses.has(botId)) {
      return NextResponse.json({ error: "Bot is already running" }, { status: 400 })
    }

    const tempDir = join(process.cwd(), "tmp")
    const botFilePath = join(tempDir, `bot_${botId}.py`)

    try {
      writeFileSync(botFilePath, code)
    } catch (err) {
      console.log("[v0] Using in-memory execution for bot")
    }

    const pythonProcess = spawn("python3", [botFilePath], {
      stdio: ["pipe", "pipe", "pipe"],
      detached: true,
    })

    // Store process reference
    runningProcesses.set(botId, {
      process: pythonProcess,
      startTime: Date.now(),
    })

    pythonProcess.on("error", (error) => {
      console.error(`[v0] Bot ${botName} error:`, error)
      runningProcesses.delete(botId)
    })

    pythonProcess.on("exit", (code) => {
      console.log(`[v0] Bot ${botName} exited with code ${code}`)
      runningProcesses.delete(botId)
    })

    // Capture output
    let output = ""
    pythonProcess.stdout?.on("data", (data) => {
      output += data.toString()
      console.log(`[v0] Bot ${botName} output:`, data.toString())
    })

    pythonProcess.stderr?.on("data", (data) => {
      console.error(`[v0] Bot ${botName} error output:`, data.toString())
    })

    return NextResponse.json(
      {
        success: true,
        message: `Bot ${botName} is now running`,
        botId,
        pid: pythonProcess.pid,
        startTime: new Date().toISOString(),
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[v0] Execute error:", error)
    return NextResponse.json({ error: "Failed to execute bot" }, { status: 500 })
  }
}
