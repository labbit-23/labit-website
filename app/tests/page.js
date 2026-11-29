import CatalogueView from "../components/CatalogueView";
import { listing } from "../lib/listing";

export const metadata = {
  title: "Lab tests with home sample collection",
  description: "Search lab tests, add them to your cart and book home sample collection with Labit Diagnostics. Prices shown are indicative; the final price is confirmed at booking.",
  alternates: { canonical: "/tests" },
};

export default async function Page({ searchParams }) {
  const data = await listing("tests", await searchParams);
  return <CatalogueView {...data} />;
}
