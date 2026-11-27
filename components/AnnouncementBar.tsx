import { brand } from "@/config/brand";

export function AnnouncementBar() {
  return (
    <div className="bg-primary-dark px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">
      {brand.shipping.standardPrice === 0 ? "Free shipping across Australia & NZ" : "Fast tracked shipping"} ·{" "}
      {brand.guarantee.label}
    </div>
  );
}
