import CatalogueView from "../components/CatalogueView";
import { listing } from "../lib/listing";
import { loadCatalogue } from "../lib/catalogue";
import { detailPath } from "../lib/slug";
import { itemListJsonLd } from "../seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const cat = await loadCatalogue();
  return {
    title: "Lab tests with home sample collection",
    description: "Search lab tests, add them to your cart and book home sample collection with Labit Diagnostics. Prices shown are indicative; the final price is confirmed at booking.",
    alternates: { canonical: "/tests" },
    ...(cat.unavailable ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Page({ searchParams }) {
  const data = await listing("tests", await searchParams);
  return (
    <>
      {!data.unavailable && data.items.length ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd("/tests", data.items, detailPath)) }} />
      ) : null}
      <CatalogueView {...data} />
    </>
  );
}
