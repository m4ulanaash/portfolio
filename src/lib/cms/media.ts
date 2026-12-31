interface KvMediaLike {
  getWithMetadata(
    key: string,
    type: "arrayBuffer",
  ): Promise<{ value: ArrayBuffer | null; metadata: { contentType?: string } | null }>
  put(
    key: string,
    value: ArrayBuffer,
    options?: { metadata?: { contentType?: string } },
  ): Promise<void>
  delete(key: string): Promise<void>
}

const MEDIA_PREFIX = "gallery:media:"

async function getCloudflareKv(): Promise<KvMediaLike | null> {
  try {
    const mod = await import("@opennextjs/cloudflare")
    const ctx = await mod.getCloudflareContext({ async: true })
    const env = ctx?.env as unknown as Record<string, unknown> | undefined
    const kv = env?.PORTFOLIO_KV as KvMediaLike | undefined
    if (kv && typeof kv.put === "function" && typeof kv.getWithMetadata === "function") {
      return kv
    }
  } catch {
    // Expected during local `next dev` outside Cloudflare Workers
  }
  return null
}

function sanitizeMediaId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, "")
}

export async function saveMediaBlob(
  rawId: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<void> {
  const id = sanitizeMediaId(rawId)
  if (!id) throw new Error("Invalid media ID")

  const kv = await getCloudflareKv()
  if (kv) {
    const buf = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer
    await kv.put(`${MEDIA_PREFIX}${id}`, buf, {
      metadata: { contentType },
    })
    return
  }

  const fs = await import("node:fs/promises")
  const path = await import("node:path")
  const dir = path.join(process.cwd(), "data", "gallery-uploads")
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(path.join(dir, `${id}.bin`), bytes)
  await fs.writeFile(path.join(dir, `${id}.meta.json`), JSON.stringify({ contentType }), "utf8")
}

export async function getMediaBlob(
  rawId: string,
): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  const id = sanitizeMediaId(rawId)
  if (!id) return null

  const kv = await getCloudflareKv()
  if (kv) {
    const result = await kv.getWithMetadata(`${MEDIA_PREFIX}${id}`, "arrayBuffer")
    if (!result?.value) return null
    return {
      bytes: new Uint8Array(result.value),
      contentType: result.metadata?.contentType || "image/webp",
    }
  }

  try {
    const fs = await import("node:fs/promises")
    const path = await import("node:path")
    const dir = path.join(process.cwd(), "data", "gallery-uploads")
    const [buf, metaText] = await Promise.all([
      fs.readFile(path.join(dir, `${id}.bin`)),
      fs.readFile(path.join(dir, `${id}.meta.json`), "utf8").catch(() => "{}"),
    ])
    const meta = JSON.parse(metaText) as { contentType?: string }
    return {
      bytes: new Uint8Array(buf),
      contentType: meta.contentType || "image/webp",
    }
  } catch {
    return null
  }
}

export async function deleteMediaBlob(rawId: string): Promise<void> {
  const id = sanitizeMediaId(rawId)
  if (!id) return

  const kv = await getCloudflareKv()
  if (kv) {
    await kv.delete(`${MEDIA_PREFIX}${id}`)
    return
  }

  try {
    const fs = await import("node:fs/promises")
    const path = await import("node:path")
    const dir = path.join(process.cwd(), "data", "gallery-uploads")
    await Promise.all([
      fs.unlink(path.join(dir, `${id}.bin`)).catch(() => {}),
      fs.unlink(path.join(dir, `${id}.meta.json`)).catch(() => {}),
    ])
  } catch {
    // ignore missing local files
  }
}
