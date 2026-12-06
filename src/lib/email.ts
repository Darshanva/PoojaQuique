const BREVO_API_KEY = process.env.BREVO_API_KEY
const BREVO_SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL || "no-reply@pujaquick.com"
const BREVO_SENDER_NAME = process.env.BREVO_SENDER_NAME || "PujaQuick"

interface SendEmailInput {
  to: string
  subject: string
  html: string
  text?: string
}

export async function sendEmail(input: SendEmailInput) {
  if (!BREVO_API_KEY) {
    throw new Error("BREVO_API_KEY is not configured")
  }
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": BREVO_API_KEY,
      "Content-Type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: BREVO_SENDER_NAME, email: BREVO_SENDER_EMAIL },
      to: [{ email: input.to }],
      subject: input.subject,
      htmlContent: input.html,
      textContent: input.text || input.html.replace(/<[^>]+>/g, " "),
    }),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`Brevo error ${res.status}: ${text.slice(0, 200)}`)
  }
  return res.json().catch(() => ({ ok: true }))
}

export async function sendWelcomeEmail(to: string, name: string) {
  return sendEmail({
    to,
    subject: "Welcome to PujaQuick",
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>Welcome to PujaQuick${name ? ", " + name : ""}!</h2><p>Your account has been created successfully. You can now book verified pujaris, track your bookings, and manage your ceremonies.</p><p><a href="https://pujaquick.vercel.app/auth/login" style="display:inline-block;padding:10px 16px;background:#5847D6;color:#fff;text-decoration:none;border-radius:8px">Sign in to PujaQuick</a></p><p>If you didn't create this account, please ignore this email.</p></div>`,
  })
}

export async function sendVerificationEmail(to: string, verifyLink: string) {
  return sendEmail({
    to,
    subject: "Verify your PujaQuick email",
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>Verify your email</h2><p>Welcome to PujaQuick. Please verify your email to secure your account.</p><p><a href="${verifyLink}" style="display:inline-block;padding:10px 16px;background:#5847D6;color:#fff;text-decoration:none;border-radius:8px">Verify email</a></p><p>If the button doesn't work, open this link:</p><p>${verifyLink}</p></div>`,
  })
}

export async function sendPasswordResetEmail(to: string, resetLink: string) {
  return sendEmail({
    to,
    subject: "Reset your PujaQuick password",
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>Reset your password</h2><p>We received a request to reset your PujaQuick password.</p><p><a href="${resetLink}" style="display:inline-block;padding:10px 16px;background:#5847D6;color:#fff;text-decoration:none;border-radius:8px">Reset password</a></p><p>This link expires in 30 minutes. If you didn't request this, you can ignore this email.</p><p>${resetLink}</p></div>`,
  })
}
