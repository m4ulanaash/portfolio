import { getDefaultCmsData, mergeCmsData } from "./defaults"
import type { CmsSectionKey, PortfolioCmsData } from "./types"

interface KvNamespaceLike {
  get(key: string, type?: "text" | "json"): Promise<unknown>
  put(key: string, value: string): Promise<void>
  delete(key: string): Promise<void>
}

export type CmsStorageBackend = "cloudflare-kv" | "local-json"

const KV_KEY = "portfolio:cms:v1"

async function getCloudflareKv(): Promise<KvNamespaceLike | null> {
  try {
    const mod = await import("@opennextjs/cloudflare")
    const ctx = await mod.getCloudflareContext({ async: true })
    const env = ctx?.env as unknown as Record<string, unknown> | undefined
    const kv = env?.PORTFOLIO_KV as KvNamespaceLike | undefined
    if (kv && typeof kv.get === "function" && typeof kv.put === "function") {
      return kv
    }
  } catch {
    // Expected during local `next dev` outside wrangler
  }
  return null
}

async function readLocalJson(): Promise<Partial<PortfolioCmsData> | null> {
  try {
    const fs = await import("node:fs/promises")
    const path = await import("node:path")
    const filePath = path.join(process.cwd(), "data", "cms-store.json")
    const content = await fs.readFile(filePath, "utf8")
    return JSON.parse(content) as Partial<PortfolioCmsData>
  } catch {
    return null
  }
}

async function writeLocalJson(data: PortfolioCmsData): Promise<void> {
  const fs = await import("node:fs/promises")
  const path = await import("node:path")
  const dir = path.join(process.cwd(), "data")
  await fs.mkdir(dir, { recursive: true })
  const filePath = path.join(dir, "cms-store.json")
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8")
}

export async function getCmsState(): Promise<{
  data: PortfolioCmsData
  backend: CmsStorageBackend
}> {
  const kv = await getCloudflareKv()
  if (kv) {
    try {
      const raw = (await kv.get(KV_KEY, "json")) as Partial<PortfolioCmsData> | null
      return { data: mergeCmsData(raw), backend: "cloudflare-kv" }
    } catch {
      return { data: getDefaultCmsData(), backend: "cloudflare-kv" }
    }
  }

  const localRaw = await readLocalJson()
  return { data: mergeCmsData(localRaw), backend: "local-json" }
}

export async function getCmsData(): Promise<PortfolioCmsData> {
  const { data } = await getCmsState()
  return data
}

export async function saveCmsData(next: PortfolioCmsData): Promise<{
  data: PortfolioCmsData
  backend: CmsStorageBackend
}> {
  const normalized: PortfolioCmsData = {
    ...mergeCmsData(next),
    updatedAt: new Date().toISOString(),
  }

  const kv = await getCloudflareKv()
  if (kv) {
    await kv.put(KV_KEY, JSON.stringify(normalized))
    return { data: normalized, backend: "cloudflare-kv" }
  }

  await writeLocalJson(normalized)
  return { data: normalized, backend: "local-json" }
}

export async function saveCmsSection<K extends CmsSectionKey>(
  section: K,
  value: PortfolioCmsData[K],
): Promise<{
  data: PortfolioCmsData
  backend: CmsStorageBackend
}> {
  const current = await getCmsData()
  const updated: PortfolioCmsData = {
    ...current,
    [section]: value,
    updatedAt: new Date().toISOString(),
  }
  return saveCmsData(updated)
}

export async function resetCmsSection(section?: CmsSectionKey): Promise<{
  data: PortfolioCmsData
  backend: CmsStorageBackend
}> {
  const defaults = getDefaultCmsData()
  if (!section) {
    return saveCmsData(defaults)
  }
  const current = await getCmsData()
  const updated: PortfolioCmsData = {
    ...current,
    [section]: defaults[section],
    updatedAt: new Date().toISOString(),
  }
  return saveCmsData(updated)
}
