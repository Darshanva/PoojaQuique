import crypto from "crypto"

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME
const API_KEY = process.env.CLOUDINARY_API_KEY
const API_SECRET = process.env.CLOUDINARY_API_SECRET

export function isCloudinaryConfigured() {
  return Boolean(CLOUD_NAME && API_KEY && API_SECRET)
}

export function signCloudinaryParams(params: Record<string, string | number>) {
  if (!API_SECRET) throw new Error("CLOUDINARY_API_SECRET not configured")
  const sorted = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&")
  return crypto.createHash("sha1").update(sorted + API_SECRET).digest("hex")
}

export async function uploadImageToCloudinary(file: File | Blob, folder = "pujaquick") {
  if (!CLOUD_NAME || !API_KEY || !API_SECRET) throw new Error("Cloudinary not configured")
  const timestamp = Math.floor(Date.now() / 1000)
  const signature = signCloudinaryParams({ folder, timestamp })
  const form = new FormData()
  form.append("file", file)
  form.append("api_key", API_KEY)
  form.append("timestamp", String(timestamp))
  form.append("signature", signature)
  form.append("folder", folder)

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: "POST", body: form })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`Cloudinary upload failed ${res.status}: ${text.slice(0, 200)}`)
  }
  return res.json() as Promise<{ secure_url: string; public_id: string; width?: number; height?: number }>
}
