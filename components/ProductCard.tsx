import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/config/products";
import { formatPrice, percentOff } from "@/lib/format";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  return (
    <Link href={`/products/${product.slug}`} className="group block overflow-hidden rounded-brand bg-white ring-1 ring-line transition hover:shadow-lg">
      <div className="relative aspect-[4/5] overflow-hidden bg-cream">
        <Image
          src={product.images[0].src}
          alt={product.images[0].alt}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          priority={priority}
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        {product.compareAtPrice && (
          <span className="absolute left-3 top-3 rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink">
            Save {percentOff(product.price, product.compareAtPrice)}%
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-heading font-semibold">{product.name}</h3>
        <p className="mt-1 text-sm text-ink-soft">{product.tagline}</p>
        <p className="mt-2">
          <span className="font-semibold text-primary-dark">{formatPrice(product.price)}</span>
          {product.compareAtPrice && <s className="ml-2 text-sm text-ink-soft">{formatPrice(product.compareAtPrice)}</s>}
        </p>
      </div>
    </Link>
  );
}
