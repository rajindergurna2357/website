const methods = ["Visa", "Mastercard", "Amex", "Apple Pay", "Google Pay"];

export function PaymentBadges({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap items-center justify-center gap-1.5 ${className}`} aria-label="Accepted payment methods">
      {methods.map((m) => (
        <li key={m} className="rounded-md border border-line bg-white px-2 py-1 text-[11px] font-semibold text-ink-soft">
          {m}
        </li>
      ))}
    </ul>
  );
}
