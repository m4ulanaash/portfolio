import { NextResponse } from "next/server"
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminCookieOptions,
  getConfiguredAdminPassword,
  isAdminAuthenticated,
  verifyAdminPassword,
} from "@/lib/cms/auth"

export async function GET() {
  const configured = Boolean(await getConfiguredAdminPassword())
  const authenticated = configured ? await isAdminAuthenticated() : false
  return NextResponse.json(
    { authenticated, configured },
    { headers: { "Cache-Control": "no-store" } },
  )
}

export async function POST(request: Request) {
  const configured = Boolean(await getConfiguredAdminPassword())
  if (!configured) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD belum diset di environment server." },
      { status: 503 },
    )
  }

  let body: { password?: string } = {}
  try {
    body = (await request.json()) as { password?: string }
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const password = typeof body.password === "string" ? body.password : ""
  const ok = await verifyAdminPassword(password)
  if (!ok) {
    return NextResponse.json({ error: "Password salah." }, { status: 401 })
  }

  const token = await createAdminSessionToken()
  const res = NextResponse.json({ authenticated: true }, { headers: { "Cache-Control": "no-store" } })
  res.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions())
  return res
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false }, { headers: { "Cache-Control": "no-store" } })
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    ...getAdminCookieOptions(),
    maxAge: 0,
  })
  return res
}
