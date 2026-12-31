import { cookies } from "next/headers"

export const ADMIN_COOKIE_NAME = "m4ulanash_admin_session"
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

async function getRuntimeEnv(key: string): Promise<string | undefined> {
  if (process.env[key]) return process.env[key]
  try {
    const mod = await import("@opennextjs/cloudflare")
    const ctx = await mod.getCloudflareContext({ async: true })
    const env = ctx?.env as unknown as Record<string, unknown> | undefined
    const val = env?.[key]
    if (typeof val === "string" && val.length > 0) return val
  } catch {
    // Local Next.js dev outside Cloudflare runtime
  }
  return undefined
}

export async function getConfiguredAdminPassword(): Promise<string | null> {
  const pw = await getRuntimeEnv("ADMIN_PASSWORD")
  return pw && pw.trim().length > 0 ? pw.trim() : null
}

async function getSigningSecret(): Promise<string> {
  const explicit = await getRuntimeEnv("ADMIN_SESSION_SECRET")
  if (explicit && explicit.trim().length >= 16) return explicit.trim()
  const pw = (await getConfiguredAdminPassword()) ?? "fallback-dev-only"
  return `m4ulanash-cms-hmac::${pw}::v1`
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

async function signPayload(payload: string): Promise<string> {
  const secret = await getSigningSecret()
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  )
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(payload))
  return toBase64Url(new Uint8Array(sigBuf))
}

export async function verifyAdminPassword(candidate: string): Promise<boolean> {
  const expected = await getConfiguredAdminPassword()
  if (!expected) return false
  return constantTimeEqual(candidate.trim(), expected)
}

export async function createAdminSessionToken(): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
  const payload = `admin.${exp}`
  const sig = await signPayload(payload)
  return `${payload}.${sig}`
}

export async function verifyAdminSessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false
  const parts = token.split(".")
  if (parts.length !== 3) return false
  const [role, expStr, sig] = parts
  if (role !== "admin") return false
  const exp = Number(expStr)
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false
  const expectedSig = await signPayload(`${role}.${expStr}`)
  return constantTimeEqual(sig, expectedSig)
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies()
  const token = store.get(ADMIN_COOKIE_NAME)?.value
  return verifyAdminSessionToken(token)
}

export function getAdminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  }
}
