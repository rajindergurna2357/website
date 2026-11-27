import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container max-w-xl py-24 text-center">
      <h1 className="font-heading text-3xl font-bold">Page not found</h1>
      <p className="mt-3 text-ink-soft">That page doesn't exist — but our best sellers do.</p>
      <Link href="/" className="btn-primary mt-8">Back to store</Link>
    </section>
  );
}
