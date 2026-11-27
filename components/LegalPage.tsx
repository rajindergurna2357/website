import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <article className="container max-w-3xl py-12 md:py-16">
      <h1 className="font-heading text-3xl font-bold md:text-4xl">{title}</h1>
      {updated && <p className="mt-2 text-sm text-ink-soft">Last updated: {updated}</p>}
      <div className="legal mt-6">{children}</div>
    </article>
  );
}

export const POLICY_UPDATED = "27 November 2026"; // TODO: update when you change a policy
