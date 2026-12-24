import { loadLivePortfolio } from "@/lib/portfolio-repository";
import { PortfolioClient } from "@/components/PortfolioClient";

// Always render fresh from Supabase (with automatic fallback to src/data/portfolio.ts)
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await loadLivePortfolio();
  return <PortfolioClient data={data} />;
}
