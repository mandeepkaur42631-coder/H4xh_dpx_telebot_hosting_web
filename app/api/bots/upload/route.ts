import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const botName = formData.get("botName") as string
    const botUsername = formData.get("botUsername") as string

    if (!file || !botName || !botUsername) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Store bot metadata
    const botData = {
      id: Date.now().toString(),
      name: botName,
      username: botUsername,
      status: "stopped",
      code: buffer.toString("utf-8"),
      createdAt: new Date().toISOString(),
      pid: null,
    }

    return NextResponse.json(botData, { status: 200 })
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
