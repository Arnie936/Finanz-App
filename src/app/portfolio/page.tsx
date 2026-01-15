import { getAssetsWithQuotes } from "@/actions/assets";
import { AssetForm } from "@/components/portfolio/AssetForm";
import { AssetList } from "@/components/portfolio/AssetList";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const assets = await getAssetsWithQuotes();

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Portfolio Tracking</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <AssetForm />
        </div>
        <div className="lg:col-span-2">
          <AssetList assets={assets} />
        </div>
      </div>
    </div>
  );
}
