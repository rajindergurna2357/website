"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({ images }: { images: { src: string; alt: string }[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="md:sticky md:top-24">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-cream">
        {images.map((img, i) => (
          <Image
            key={img.src}
            src={img.src}
            alt={img.alt}
            fill
            priority={i === 0}
            sizes="(min-width: 768px) 50vw, 100vw"
            className={`object-cover transition-opacity duration-300 ${i === active ? "opacity-100" : "opacity-0"}`}
            aria-hidden={i !== active}
          />
        ))}
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Product images">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              aria-pressed={i === active}
              className={`relative aspect-square overflow-hidden rounded-xl ring-2 transition ${i === active ? "ring-primary-dark" : "ring-transparent hover:ring-line"}`}
            >
              <Image src={img.src} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
