import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { cachedQuery } from "@/lib/cache";
import { formatFCFA } from "@/lib/format";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { expirePromotions } from "@/lib/promotions";
import { productWithVariantsInclude, storefrontFilter, toProductCardData } from "@/lib/catalog";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductDetailView } from "@/components/store/ProductDetailView";
import { SectionHeading } from "@/components/home/Sections";

export const dynamic = "force-dynamic";

/** Product + its related items, cached per slug (see lib/cache). */
const loadProduct = cachedQuery(async (slug: string) => {
  const product = await prisma.product.findFirst({
    where: { AND: [{ slug }, storefrontFilter] },
    include: productWithVariantsInclude,
  });
  const related = product
    ? await prisma.product.findMany({
        where: { AND: [{ categoryId: product.categoryId, id: { not: product.id } }, storefrontFilter], variants: { some: {} } },
        take: 4,
        include: productWithVariantsInclude,
      })
    : [];
  return { product, related };
}, "product", 300);

const findProduct = cache(async (slug: string) => (await loadProduct(slug)).product);

function plain(text: string, max = 160) {
  const t = text.replace(/[#*_>`]/g, "").replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await findProduct(slug).catch(() => null);
  if (!product) return { title: "Produit introuvable", robots: { index: false } };
  const from = Math.min(...product.variants.map((v) => v.price));
  const image = product.variants.flatMap((v) => v.images)[0]?.url;
  const title = product.seoTitle || `${product.name} à Dakar, dès ${formatFCFA(from)}`;
  const description =
    product.seoDescription ||
    plain(`${product.name} ${product.brand !== "Apple" ? product.brand : ""} neuf et garanti chez Balla Business Service. ${product.description}`);
  return {
    title,
    description,
    alternates: { canonical: `/boutique/${product.slug}` },
    openGraph: { type: "website", title, description, url: `/boutique/${product.slug}`, ...(image ? { images: [{ url: image, alt: product.name }] } : {}) },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await expirePromotions();
  const product = await findProduct(slug);

  if (!product || product.variants.length === 0) notFound();

  const { related } = await loadProduct(slug);

  const prices = product.variants.map((v) => v.price);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    description: product.description.slice(0, 500),
    image: product.variants.flatMap((v) => v.images.map((i) => i.url)).slice(0, 6),
    sku: product.variants[0]?.sku,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "XOF",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: product.variants.length,
      availability: product.variants.some((v) => v.stock > 0) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/boutique/${product.slug}`,
      seller: { "@type": "Organization", name: SITE_NAME },
    },
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container-page pt-6 lg:pt-8">
        <nav aria-label="Fil d’Ariane" className="font-mono text-[11.5px] text-slate">
          <Link href="/" className="hover:text-ink">Accueil</Link>
          <span className="mx-2">/</span>
          <Link href={`/boutique?categorie=${product.category.slug}`} className="hover:text-ink">
            {product.category.name}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-ink">{product.name}</span>
        </nav>
      </div>

      <div className="container-page py-6 lg:py-10">
        <ProductDetailView product={product} />
      </div>

      {related.length > 0 && (
        <section className="section-space-sm bg-paper">
          <div className="container-page">
            <SectionHeading index="+" label="Même gamme" title="À comparer aussi." />
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={toProductCardData(p)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
