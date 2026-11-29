import { notFound } from "next/navigation";
import { PRODUCTS } from "../../components/products";
import ProductView from "./ProductView";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = PRODUCTS.find((x) => x.slug === slug);
  return p ? { title: `${p.name} | Labit`, description: p.blurb } : {};
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = PRODUCTS.find((x) => x.slug === slug);
  if (!product) notFound();
  const others = PRODUCTS.filter((x) => x.slug !== slug);
  return <ProductView product={product} others={others} />;
}
