import { brand } from "@/config/brand";
import { ChatIcon, LockIcon, ShieldIcon, TruckIcon } from "./icons";

const badges = [
  { Icon: TruckIcon, title: brand.shipping.standardPrice === 0 ? "Free Shipping" : "Fast Shipping", body: `Australia & NZ, tracked` },
  { Icon: ShieldIcon, title: `${brand.guarantee.days}-Day Guarantee`, body: "Love it or your money back" },
  { Icon: LockIcon, title: "Secure Checkout", body: "Powered by Stripe" },
  { Icon: ChatIcon, title: "Real Support", body: brand.supportHours },
];

export function TrustBadges({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={`grid grid-cols-2 gap-3 ${compact ? "" : "md:grid-cols-4 md:gap-6"}`}>
      {badges.map(({ Icon, title, body }) => (
        <li key={title} className="flex items-center gap-3 rounded-brand bg-white/70 p-3 ring-1 ring-line">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream text-primary-dark">
            <Icon width={20} height={20} />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold">{title}</span>
            <span className="block text-xs text-ink-soft">{body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
