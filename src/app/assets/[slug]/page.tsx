import { DivergenceChart } from "@/components/DivergenceChart";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { WrapperTable } from "@/components/WrapperTable";

/** Asset detail (FR-2). TODO(R-5.3): load `getAssetBySlug(slug)`. */
export default async function AssetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Asset: {slug}</h1>
      <WrapperTable />
      <DivergenceChart />
      <DisclaimerBanner />
    </section>
  );
}
