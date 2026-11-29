import { notFound } from "next/navigation";
import TestDetail from "../../components/TestDetail";
import { CatalogueDownShell } from "../../components/PackageDetail";
import { JsonLd } from "../../components/StoreBits";
import { loadCatalogue, priceLabel } from "../../lib/catalogue";
import { detailRobots, relatedTests, resolveDetail } from "../../lib/detail";
import { detailPath, staticParams } from "../../lib/slug";
import { SITE_URL, breadcrumbJsonLd } from "../../seo";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return staticParams(await loadCatalogue(), "test");
}

export async function generateMetadata({ params }) {
  const { code } = await params;
  const cat = await loadCatalogue();
  const r = resolveDetail(cat, "test", code);
  if (r.status === "unavailable") return { title: "Lab test", robots: { index: false, follow: true } };
  if (r.status === "notfound") return { title: "Test not found", robots: { index: false, follow: false } };
  const t = r.item;
  return {
    title: `${t.name} test${t.code ? ` (${t.code})` : ""}`,
    description: `${t.name}${t.code ? ` (code ${t.code})` : ""}: ${t.home_collection ? "home sample collection available" : "centre visit only"}${t.fasting ? ", fasting flagged" : ""}. ${priceLabel(t.price)}, final price confirmed at booking. Book with Labit Diagnostics.`,
    alternates: { canonical: `${SITE_URL}${detailPath(t)}` },
    robots: detailRobots(cat),
  };
}

export default async function Page({ params }) {
  const { code } = await params;
  const cat = await loadCatalogue();
  const r = resolveDetail(cat, "test", code);
  if (r.status === "unavailable") return <CatalogueDownShell kind="test" />;
  if (r.status === "notfound") notFound();
  const test = r.item;
  const crumbs = [{ name: "Home", path: "/" }, { name: "Tests", path: "/tests" }, { name: test.name, path: detailPath(test) }];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <TestDetail test={test} related={relatedTests(cat.tests, test)} crumbs={crumbs} sample={cat.fixture} />
    </>
  );
}
