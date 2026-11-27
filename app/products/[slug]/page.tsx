import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import { getProduct, products, visibleReviews } from "@/config/products";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductPurchase } from "@/components/ProductPurchase";
import { TrustBadges } from "@/components/TrustBadges";
import { Reviews, averageRating } from "@/components/Reviews";
import { Faq } from "@/components/Faq";
import { ShieldIcon } from "@/components/icons";

type Params = { params: { slug: string } };

export function generateStaticParams() {
  return products.filter((p) => !p.hidden).map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const product = getProduct(params.slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { title: product.name, description: product.tagline, images: [product.images[0].src] },
  };
}

export default function ProductPage({ params }: Params) {
  const product = getProduct(params.slug);
  if (!product || product.hidden) notFound();

  const reviews = visibleReviews(product);
  const realReviews = reviews.filter((r) => !r.sample);
  const rating = averageRating(reviews);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => `${brand.url}${i.src}`),
    brand: { "@type": "Brand", name: brand.name },
    offers: {
      "@type": "Offer",
      priceCurrency: brand.currency,
      price: (product.price / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      url: `${brand.url}/products/${product.slug}`,
    },
    ...(realReviews.length
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: averageRating(realReviews).toFixed(1), reviewCount: realReviews.length } }
      : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ABOVE THE FOLD */}
      <section className="container grid gap-8 py-6 md:grid-cols-2 md:gap-12 md:py-12">
        <ProductGallery images={product.images} />
        <ProductPurchase product={product} rating={rating} reviewCount={reviews.length} />
      </section>

      <section className="container pb-10">
        <TrustBadges />
      </section>

      {/* BENEFITS */}
      {product.benefits.length > 0 && (
        <section className="section bg-white" aria-labelledby="benefits-title">
          <div className="container">
            <p className="eyebrow text-center">Why you'll love it</p>
            <h2 id="benefits-title" className="h2 mx-auto mt-2 max-w-2xl text-center">{product.tagline}</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {product.benefits.map((b) => (
                <div key={b.title} className="rounded-brand bg-bg p-6 ring-1 ring-line">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-cream text-2xl" aria-hidden>{b.icon}</span>
                  <h3 className="mt-4 font-heading text-lg font-semibold">{b.title}</h3>
                  <p className="mt-2 text-ink-soft">{b.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      {product.howItWorks.length > 0 && (
        <section className="section" aria-labelledby="how-title">
          <div className="container grid items-center gap-10 md:grid-cols-2">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[24px]">
              <Image src={product.images[1]?.src || product.images[0].src} alt={product.images[1]?.alt || product.images[0].alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div>
              <p className="eyebrow">How it works</p>
              <h2 id="how-title" className="h2 mt-2">Ready in 3 simple steps</h2>
              <ol className="mt-8 space-y-6">
                {product.howItWorks.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-dark font-heading font-bold text-white">{i + 1}</span>
                    <span>
                      <span className="block font-heading text-lg font-semibold">{s.title}</span>
                      <span className="block text-ink-soft">{s.body}</span>
                    </span>
                  </li>
                ))}
              </ol>
              {product.inTheBox.length > 0 && (
                <div className="mt-8 rounded-brand bg-cream/70 p-5">
                  <h3 className="font-heading font-semibold">What's in the box</h3>
                  <ul className="mt-2 space-y-1 text-sm">
                    {product.inTheBox.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* COMPARISON */}
      <section className="section bg-white" aria-labelledby="compare-title">
        <div className="container max-w-3xl">
          <h2 id="compare-title" className="h2 text-center">{brand.name} vs. the old way</h2>
          <div className="mt-8 overflow-hidden rounded-brand ring-1 ring-line">
            <table className="w-full text-left text-sm sm:text-base">
              <thead className="bg-bg">
                <tr>
                  <th scope="col" className="p-4" />
                  <th scope="col" className="p-4 text-center font-heading text-primary-dark">{brand.name}</th>
                  <th scope="col" className="p-4 text-center font-heading text-ink-soft">Box grater</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[
                  ["Fingers kept away from blades", true, false],
                  ["5 cuts in one tool", true, false],
                  ["Stays put on the bench", true, false],
                  ["Even results every time", true, false],
                  ["Fast rinse-clean", true, false],
                ].map(([label, a, b]) => (
                  <tr key={label as string}>
                    <th scope="row" className="p-4 font-medium">{label}</th>
                    <td className="p-4 text-center text-lg">{a ? "✅" : "❌"}</td>
                    <td className="p-4 text-center text-lg">{b ? "✅" : "❌"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* GUARANTEE */}
      <section className="section">
        <div className="container max-w-3xl">
          <div className="flex flex-col items-center gap-5 rounded-[24px] bg-cream p-8 text-center md:flex-row md:text-left">
            <span className="grid h-24 w-24 shrink-0 place-items-center rounded-full border-4 border-primary-dark bg-white text-primary-dark">
              <ShieldIcon width={44} height={44} />
            </span>
            <div>
              <h2 className="font-heading text-2xl font-bold">{brand.guarantee.label}</h2>
              <p className="mt-2 text-ink-soft">
                Try {brand.name} in your kitchen for {brand.guarantee.days} days. If it doesn't make prep easier, contact us and we'll
                refund you — no awkward questions.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Reviews reviews={reviews} />
      <Faq items={product.faqs} />
    </>
  );
}
