import { NextRequest, NextResponse } from "next/server"
import { uploadImageToCloudinary, isCloudinaryConfigured } from "@/lib/cloudinary"
import { getSessionUser } from "@/lib/auth-session"
import { assertSameOrigin, limitOr429 } from "@/lib/api-guard"

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"])

export async function POST(req: NextRequest) {
  try {
    const originErr = assertSameOrigin(req); if (originErr) return originErr
    const session = await getSessionUser()
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    const limited = await limitOr429(req, `upload:${session.id}`, 15, 600); if (limited) return limited

    if (!isCloudinaryConfigured()) return NextResponse.json({ success: false, error: "Upload service not configured" }, { status: 503 })

    const form = await req.formData()
    const file = form.get("file")
    const folderRaw = String(form.get("folder") || "pujaquick").replace(/[^a-zA-Z0-9/_-]/g, "").slice(0, 60) || "pujaquick"
    if (!(file instanceof File)) return NextResponse.json({ success: false, error: "File required" }, { status: 400 })
    if (!ALLOWED.has(file.type)) return NextResponse.json({ success: false, error: "Only image uploads are allowed (JPG, PNG, WEBP, AVIF, GIF)." }, { status: 400 })
    if (file.size <= 0 || file.size > MAX_BYTES) return NextResponse.json({ success: false, error: "Image must be 5MB or smaller." }, { status: 400 })

    const uploaded = await uploadImageToCloudinary(file, `pujaquick/${folderRaw}`)
    return NextResponse.json({ success: true, url: uploaded.secure_url, publicId: uploaded.public_id, width: uploaded.width, height: uploaded.height })
  } catch (err) {
    console.error("[api/uploads]", err)
    return NextResponse.json({ success: false, error: "Upload failed" }, { status: 500 })
  }
}
