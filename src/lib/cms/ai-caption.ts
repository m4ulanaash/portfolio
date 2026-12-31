export interface AiPhotoCaption {
  caption: string
  location: string
  category: string
}

const VALID_CATEGORIES = ["Night", "Analog", "Cafe", "Street", "Nature", "Portrait"] as const
const GEMINI_MODELS = ["gemini-flash-lite-latest", "gemini-3.5-flash-lite"] as const

async function getGeminiApiKey(): Promise<string | null> {
  if (process.env.GEMINI_API_KEY?.trim()) {
    return process.env.GEMINI_API_KEY.trim()
  }
  try {
    const mod = await import("@opennextjs/cloudflare")
    const ctx = await mod.getCloudflareContext({ async: true })
    const env = ctx?.env as unknown as Record<string, unknown> | undefined
    const val = env?.GEMINI_API_KEY
    if (typeof val === "string" && val.trim().length > 0) return val.trim()
  } catch {
    // Local Next.js dev outside Cloudflare Workers
  }
  return null
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = ""
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize)
    binary += String.fromCharCode(...slice)
  }
  return btoa(binary)
}

export async function generatePhotoCaption(
  bytes: Uint8Array,
  mimeType: string,
): Promise<AiPhotoCaption | null> {
  const apiKey = await getGeminiApiKey()
  if (!apiKey) return null

  const base64Data = uint8ToBase64(bytes)
  const prompt = [
    "You are curating a minimalist, dark editorial photography gallery for a young developer & photographer.",
    "Look closely at this photo and return ONLY valid JSON with three fields:",
    '- "caption": A concise, evocative 4 to 8 word English caption describing the scene/mood (no quotes, no hashtags, no trailing period). Example style: "Warm storefront glow at dusk", "Red lanterns and midnight convenience neon".',
    '- "location": A short 1 to 3 word place/setting label. If a clear cafe/shop/landmark sign is visible in the photo, use that name; otherwise use a clean setting like "Night Street", "Cafe Corner", "Urban Walk", "Golden Hour", "Quiet Interior", or "City View".',
    `- "category": Pick exactly ONE best-matching category from: ${VALID_CATEGORIES.join(", ")}.`,
  ].join("\n")

  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          {
            inline_data: {
              mime_type: mimeType || "image/webp",
              data: base64Data,
            },
          },
          { text: prompt },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 160,
      responseMimeType: "application/json",
    },
  }

  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      )
      if (!res.ok) continue

      const json = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> }
        }>
      }
      const rawText = json.candidates?.[0]?.content?.parts?.find((p) => p.text)?.text?.trim()
      if (!rawText) continue

      const cleaned = rawText
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim()
      const parsed = JSON.parse(cleaned) as Partial<AiPhotoCaption>

      const caption = typeof parsed.caption === "string" ? parsed.caption.trim() : ""
      const location = typeof parsed.location === "string" ? parsed.location.trim() : ""
      const rawCat = typeof parsed.category === "string" ? parsed.category.trim() : ""
      const matchedCat =
        VALID_CATEGORIES.find((c) => c.toLowerCase() === rawCat.toLowerCase()) ?? "Street"

      if (caption) {
        return {
          caption: caption.replace(/\.+$/, ""),
          location: location || matchedCat,
          category: matchedCat,
        }
      }
    } catch {
      // Try next fallback model
    }
  }

  return null
}
