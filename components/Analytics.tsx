"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { GA4_ID, PIXEL_ID, initTracking, trackPageView } from "@/lib/tracking";

/** Loads Meta Pixel + GA4 and fires a PageView on every route change. */
export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    initTracking();
  }, []);

  useEffect(() => {
    if (pathname) trackPageView(pathname);
  }, [pathname]);

  return (
    <>
      {PIXEL_ID && <Script id="meta-pixel" src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />}
      {GA4_ID && <Script id="ga4" src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} strategy="afterInteractive" />}
    </>
  );
}
