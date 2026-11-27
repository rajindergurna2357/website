import type { Review } from "@/config/products";
import { Stars } from "./Stars";
import { CheckIcon } from "./icons";

export function averageRating(reviews: Review[]) {
  if (!reviews.length) return 0;
  return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
}

export function Reviews({ reviews, title = "What customers are saying" }: { reviews: Review[]; title?: string }) {
  if (!reviews.length) return null;
  const avg = averageRating(reviews);
  const hasSamples = reviews.some((r) => r.sample);
  return (
    <section id="reviews" className="section bg-white" aria-labelledby="reviews-title">
      <div className="container">
        <p className="eyebrow text-center">Reviews</p>
        <h2 id="reviews-title" className="h2 mt-2 text-center">{title}</h2>
        <p className="mt-3 flex items-center justify-center gap-2 text-sm text-ink-soft">
          <Stars rating={avg} /> {avg.toFixed(1)} from {reviews.length} review{reviews.length === 1 ? "" : "s"}
        </p>
        {hasSamples && (
          <p className="mx-auto mt-4 max-w-xl rounded-brand bg-cream p-3 text-center text-sm">
            <strong>Dev preview:</strong> sample reviews are shown so you can see the layout. They are hidden in production —
            add real reviews in <code>config/products.ts</code>.
          </p>
        )}
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {reviews.map((r, i) => (
            <li key={i} className="flex flex-col rounded-brand bg-bg p-5 ring-1 ring-line">
              <Stars rating={r.rating} />
              <h3 className="mt-3 font-semibold">{r.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{r.body}</p>
              <p className="mt-4 flex items-center gap-2 text-sm font-medium">
                {r.name}
                {r.location && <span className="text-ink-soft">· {r.location}</span>}
                {r.verified && (
                  <span className="inline-flex items-center gap-1 text-xs text-primary-dark">
                    <CheckIcon width={14} height={14} /> Verified buyer
                  </span>
                )}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
