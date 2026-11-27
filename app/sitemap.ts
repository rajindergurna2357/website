import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { products } from "@/config/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/shipping-policy", "/refund-policy", "/privacy-policy", "/terms-of-service", "/contact"];
  return [
    ...pages.map((p) => ({ url: `${brand.url}${p}`, lastModified: new Date() })),
    ...products.filter((p) => !p.hidden).map((p) => ({ url: `${brand.url}/products/${p.slug}`, lastModified: new Date() })),
  ];
}
