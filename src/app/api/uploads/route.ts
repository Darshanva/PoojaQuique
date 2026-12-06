import { NextRequest, NextResponse } from "next/server"
import { uploadImageToCloudinary, isCloudinaryConfigured } from "@/lib/cloudinary"
import { getSessionUser } from "@/lib/auth-session"
import { rateLimit } from "@/lib/redis"

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const rl = await rateLimit(`upload:${session.id}`, 20, 60 * 10)
    if (!rl.ok) return NextResponse.json({ success: false, error: "Rate limit exceeded" }, { status: 429 })

    if (!isCloudinaryConfigured()) return NextResponse.json({ success: false, error: "Cloudinary not configured" }, { status: 503 })

    const form = await req.formData()
    const file = form.get("file")
    const folder = String(form.get("folder") || "pujaquick")
    if (!(file instanceof Blob)) return NextResponse.json({ success: false, error: "File required" }, { status: 400 })

    const uploaded = await uploadImageToCloudinary(file, folder)
    return NextResponse.json({ success: true, url: uploaded.secure_url, publicId: uploaded.public_id, width: uploaded.width, height: uploaded.height })
  } catch (err) {
    console.error("[api/uploads]", err)
    return NextResponse.json({ success: false, error: "Upload failed" }, { status: 500 })
  }
}
