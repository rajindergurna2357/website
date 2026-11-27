import { PlusIcon } from "./icons";

export function Faq({ items, title = "Frequently asked questions" }: { items: { q: string; a: string }[]; title?: string }) {
  if (!items.length) return null;
  return (
    <section className="section" aria-labelledby="faq-title">
      <div className="container max-w-3xl">
        <p className="eyebrow text-center">FAQ</p>
        <h2 id="faq-title" className="h2 mt-2 text-center">{title}</h2>
        <div className="mt-8 divide-y divide-line rounded-brand bg-white ring-1 ring-line">
          {items.map((f) => (
            <details key={f.q} className="group px-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 font-semibold">
                {f.q}
                <PlusIcon className="faq-icon shrink-0 text-primary-dark transition-transform" width={20} height={20} />
              </summary>
              <p className="pb-5 text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }),
        }}
      />
    </section>
  );
}
