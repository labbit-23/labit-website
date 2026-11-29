import { notFound } from "next/navigation";
import PackageDetail, { CatalogueDownShell } from "../../components/PackageDetail";
import { JsonLd } from "../../components/StoreBits";
import { loadCatalogue, priceLabel } from "../../lib/catalogue";
import { detailRobots, resolveDetail, siblingPackages } from "../../lib/detail";
import { sortVariants } from "../../lib/compare";
import { leadsReady } from "../../lib/readiness";
import { detailPath, staticParams } from "../../lib/slug";
import { SITE_URL, breadcrumbJsonLd } from "../../seo";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return staticParams(await loadCatalogue(), "package");
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cat = await loadCatalogue();
  const r = resolveDetail(cat, "package", slug);
  if (r.status === "unavailable") return { title: "Health package", robots: { index: false, follow: true } };
  if (r.status === "notfound") return { title: "Package not found", robots: { index: false, follow: false } };
  const p = r.item;
  const bits = [p.test_count ? `${p.test_count} tests` : null, p.parameter_count ? `${p.parameter_count} parameters` : null].filter(Boolean).join(", ");
  return {
    title: `${p.name}${p.group_name ? ` (${p.group_name})` : ""} health checkup package`,
    description: `${p.name}${p.group_name ? ` from ${p.group_name}` : ""}: health checkup package${bits ? ` with ${bits}` : ""}. ${priceLabel(p.price)}, final price confirmed at booking. Book with home sample collection through Labit Diagnostics.`,
    alternates: { canonical: `${SITE_URL}${detailPath(p)}` },
    robots: detailRobots(cat),
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const cat = await loadCatalogue();
  const r = resolveDetail(cat, "package", slug);
  if (r.status === "unavailable") return <CatalogueDownShell kind="package" />;
  if (r.status === "notfound") notFound();
  const pkg = r.item;
  const crumbs = [{ name: "Home", path: "/" }, { name: "Packages", path: "/packages" }, { name: pkg.name, path: detailPath(pkg) }];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PackageDetail pkg={pkg} siblings={sortVariants(siblingPackages(cat.packages, pkg))} crumbs={crumbs} sample={cat.fixture} leadsReady={leadsReady()} />
    </>
  );
}
