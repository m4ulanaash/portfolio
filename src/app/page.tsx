import { AxiBentoPortfolio } from "@/components/bento/axi-bento-portfolio"
import { getCmsData } from "@/lib/cms/storage"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const cms = await getCmsData()
  return <AxiBentoPortfolio initialCms={cms} />
}
