import PackagesExplorer from "../components/PackagesExplorer";
import { JsonLd } from "../components/StoreBits";
import { loadCatalogue, matchesQuery } from "../lib/catalogue";
import { groupPackages } from "../lib/compare";
import { detailPath } from "../lib/slug";
import { itemListJsonLd } from "../seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const cat = await loadCatalogue();
  return {
    title: "Health checkup packages",
    description: "Browse health checkup packages grouped by type, compare up to three side by side, and book with home sample collection through Labit Diagnostics. Prices are indicative.",
    alternates: { canonical: "/packages" },
    ...(cat.unavailable ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const q = String(sp.q || "").slice(0, 80);
  const home = sp.home === "1";
  const cat = await loadCatalogue({ q });
  const items = cat.packages.filter((p) => (matchesQuery(p, q) || matchesQuery({ name: p.group_name, code: "" }, q)) && (!home || p.home_collection === true));
  const groups = groupPackages(items);
  return (
    <>
      {!cat.unavailable && items.length ? <JsonLd data={itemListJsonLd("/packages", groups.flatMap((g) => g.variants), detailPath)} /> : null}
      <PackagesExplorer groups={groups} total={items.length} sample={cat.fixture} unavailable={cat.unavailable} q={q} home={home} />
    </>
  );
}
