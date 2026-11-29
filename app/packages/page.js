import CatalogueView from "../components/CatalogueView";
import { listing } from "../lib/listing";
import { loadCatalogue } from "../lib/catalogue";
import { itemListJsonLd } from "../seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const cat = await loadCatalogue();
  return {
    title: "Health checkup packages",
    description: "Browse health checkup packages with a clear list of included tests, and book with home sample collection through Labit Diagnostics. Prices are indicative.",
    alternates: { canonical: "/packages" },
    ...(cat.unavailable ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Page({ searchParams }) {
  const data = await listing("packages", await searchParams);
  return (
    <>
      {!data.unavailable && data.items.length ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd("/packages", data.items)) }} />
      ) : null}
      <CatalogueView {...data} />
    </>
  );
}
