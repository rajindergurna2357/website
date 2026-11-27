import Link from "next/link";
import { brand } from "@/config/brand";
import { PaymentBadges } from "./PaymentBadges";

const links = [
  { href: "/shipping-policy", label: "Shipping Policy" },
  { href: "/refund-policy", label: "Refund & Returns" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
  { href: "/contact", label: "Contact Us" },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-white pb-24 pt-12 md:pb-12">
      <div className="container grid gap-8 md:grid-cols-3">
        <div>
          <p className="font-heading text-xl font-bold text-primary-dark">{brand.name}</p>
          <p className="mt-2 max-w-xs text-sm text-ink-soft">{brand.tagline}</p>
        </div>
        <nav aria-label="Policies">
          <ul className="grid gap-2 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-ink-soft hover:text-primary-dark">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="text-sm text-ink-soft">
          <p>
            Questions? <a className="text-primary-dark underline" href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>
          </p>
          <p className="mt-1">{brand.supportHours}</p>
          <PaymentBadges className="mt-4 !justify-start" />
        </div>
      </div>
      <p className="container mt-10 text-xs text-ink-soft">
        © {new Date().getFullYear()} {brand.legalName}
        {brand.abn ? ` · ABN ${brand.abn}` : ""}. All prices in AUD incl. GST where applicable.
      </p>
    </footer>
  );
}
