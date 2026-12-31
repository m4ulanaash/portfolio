import { NextRequest, NextResponse } from "next/server"

const RECIPIENT_EMAIL = "maulanash1117@gmail.com"

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string; message?: string }
    const email = (body.email || "").trim()
    const message = (body.message || "").trim()

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Format email nggak valid." },
        { status: 400 },
      )
    }

    if (!message || message.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Pesan nggak boleh kosong." },
        { status: 400 },
      )
    }

    // 1. Web3Forms (100% FREE, reachable from Indonesia, public form access key — delivers to maulanash1117@gmail.com)
    const web3Key =
      process.env.WEB3FORMS_ACCESS_KEY || "9e8af580-3842-49c4-a797-19098369e175"
    if (web3Key) {
      const w3Res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: web3Key,
          subject: `Portfolio Inquiry from ${email}`,
          from_name: email,
          email,
          replyto: email,
          message,
        }),
      })
      const w3Data = (await w3Res.json().catch(() => ({}))) as {
        success?: boolean
        message?: string
      }
      if (w3Res.ok && w3Data.success) {
        return NextResponse.json({ ok: true, provider: "web3forms" })
      }
    }

    // 2. Optional Resend API
    const resendKey = process.env.RESEND_API_KEY
    if (resendKey) {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Portfolio Contact <onboarding@resend.dev>",
          to: [RECIPIENT_EMAIL],
          reply_to: email,
          subject: `Portfolio Inquiry from ${email}`,
          text: `From: ${email}\n\n${message}`,
        }),
      })
      if (resendRes.ok) {
        return NextResponse.json({ ok: true, provider: "resend" })
      }
    }

    // No server mail key configured yet -> tell client to smoothly open pre-filled Gmail compose
    return NextResponse.json({ ok: false, fallback: "gmail" }, { status: 200 })
  } catch {
    return NextResponse.json(
      { ok: false, fallback: "gmail", error: "Server gagal mengirim — dialihkan ke Gmail." },
      { status: 500 },
    )
  }
}
