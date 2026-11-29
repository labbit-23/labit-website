import CatalogueView from "../components/CatalogueView";
import { listing } from "../lib/listing";

export const metadata = {
  title: "Health checkup packages",
  description: "Browse health checkup packages with a clear list of included tests, and book with home sample collection through Labit Diagnostics. Prices are indicative.",
  alternates: { canonical: "/packages" },
};

export default async function Page({ searchParams }) {
  const data = await listing("packages", await searchParams);
  return <CatalogueView {...data} />;
}
