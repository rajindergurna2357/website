"use client";

import Link from "next/link";
import { brand } from "@/config/brand";
import { useCart } from "@/lib/cart";
import { BagIcon } from "./icons";

export function Header() {
  const { count, open } = useCart();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="font-heading text-2xl font-bold tracking-tight text-primary-dark">
          {brand.name}
        </Link>
        <nav className="flex items-center gap-1 sm:gap-4">
          <Link href="/#shop" className="hidden px-2 py-2 text-sm font-medium hover:text-primary-dark sm:block">
            Shop
          </Link>
          <Link href="/contact" className="hidden px-2 py-2 text-sm font-medium hover:text-primary-dark sm:block">
            Contact
          </Link>
          <button
            type="button"
            onClick={open}
            className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-cream"
            aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}
          >
            <BagIcon />
            {count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary-dark px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
