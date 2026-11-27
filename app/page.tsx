import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand";
import { homeFaqs, products, visibleReviews } from "@/config/products";
import { formatPrice } from "@/lib/format";
import { TrustBadges } from "@/components/TrustBadges";
import { ProductCard } from "@/components/ProductCard";
import { Reviews, averageRating } from "@/components/Reviews";
import { Faq } from "@/components/Faq";
import { Stars } from "@/components/Stars";

export default function HomePage() {
  const listed = products.filter((p) => !p.hidden);
  const hero = listed.find((p) => p.bestSeller) || listed[0];
  const reviews = listed.flatMap((p) => visibleReviews(p));
  const avg = averageRating(reviews);

  return (
    <>
      {/* HERO */}
      <section className="overflow-hidden bg-cream/60">
        <div className="container grid items-center gap-8 py-10 md:grid-cols-2 md:py-16">
          <div className="order-2 md:order-1">
            {reviews.length > 0 && (
              <p className="flex items-center gap-2 text-sm font-medium">
                <Stars rating={avg} /> Rated {avg.toFixed(1)}/5 by customers
              </p>
            )}
            <h1 className="mt-3 font-heading text-4xl font-bold leading-[1.05] text-ink md:text-6xl">
              One crank.
              <br />
              <span className="text-primary-dark">Five jobs.</span>
            </h1>
            <p className="mt-4 max-w-md text-lg text-ink-soft">
              Shred, slice, julienne and grind in seconds — without ever putting your knuckles near a blade.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href={`/products/${hero.slug}`} className="btn-primary text-lg">
                Shop {hero.shortName} — {formatPrice(hero.price)}
              </Link>
              <span className="text-sm text-ink-soft">{brand.guarantee.label}</span>
            </div>
          </div>
          <div className="relative order-1 aspect-[4/5] w-full overflow-hidden rounded-[28px] md:order-2">
            <Image
              src={hero.images[0].src}
              alt={hero.images[0].alt}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="container -mt-px py-8">
        <TrustBadges />
      </section>

      {/* BEST SELLERS */}
      <section id="shop" className="section pt-6" aria-labelledby="shop-title">
        <div className="container">
          <p className="eyebrow">Best sellers</p>
          <h2 id="shop-title" className="h2 mt-2">Kitchen prep, made effortless</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {listed.map((p, i) => (
              <ProductCard key={p.slug} product={p} priority={i === 0} />
            ))}
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="section bg-white">
        <div className="container grid gap-10 md:grid-cols-2 md:items-center">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px]">
            <Image src={hero.images[3]?.src || hero.images[0].src} alt={hero.images[3]?.alt || hero.images[0].alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <p className="eyebrow">Why {brand.name}</p>
            <h2 className="h2 mt-2">Retire the box grater</h2>
            <ul className="mt-6 space-y-5">
              {hero.benefits.map((b) => (
                <li key={b.title} className="flex gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cream text-2xl" aria-hidden>{b.icon}</span>
                  <span>
                    <span className="block font-semibold">{b.title}</span>
                    <span className="block text-ink-soft">{b.body}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Link href={`/products/${hero.slug}`} className="btn-primary mt-8 text-lg">Get yours</Link>
          </div>
        </div>
      </section>

      <Reviews reviews={reviews} />
      <Faq items={homeFaqs} />
    </>
  );
}
