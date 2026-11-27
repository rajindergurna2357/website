import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { LegalPage, POLICY_UPDATED } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of Service" };

export default function Terms() {
  return (
    <LegalPage title="Terms of Service" updated={POLICY_UPDATED}>
      <p>
        These terms apply to your use of this website and any purchase from {brand.legalName}
        {brand.abn ? ` (ABN ${brand.abn})` : ""}. By placing an order you agree to them.
      </p>

      <h2>Products & pricing</h2>
      <p>All prices are in Australian dollars (AUD) and include GST where applicable. We try to make product descriptions and images accurate, but colours and minor details may vary slightly. We may change prices at any time, but changes won't affect orders already confirmed.</p>

      <h2>Orders</h2>
      <p>Your order is an offer to buy. We accept it when we send your order confirmation email. We may cancel and fully refund an order if a product is unavailable, if there's an obvious pricing error, or if we suspect fraud.</p>

      <h2>Payment</h2>
      <p>Payments are processed securely by Stripe. Promotional codes must be entered at checkout and can't be applied after an order is placed.</p>

      <h2>Shipping, returns & refunds</h2>
      <p>
        See our <Link href="/shipping-policy">Shipping Policy</Link> and <Link href="/refund-policy">Refund & Returns Policy</Link>.
      </p>

      <h2>Product use</h2>
      <p>Please follow the included instructions. Blades are sharp — handle drums with care and keep the product out of reach of young children when not supervised.</p>

      <h2>Australian Consumer Law</h2>
      <p>Nothing in these terms excludes, restricts or modifies any consumer guarantee, right or remedy you have under the Australian Consumer Law or other law that cannot be excluded. To the extent permitted by law, our liability is otherwise limited to replacing the goods or refunding the price paid.</p>

      <h2>Intellectual property</h2>
      <p>All content on this site (text, images, logos) belongs to {brand.legalName} or its licensors and can't be used without permission.</p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of Australia.{/* TODO: name your state, e.g. "New South Wales" */}</p>

      <h2>Contact</h2>
      <p>Questions about these terms? Email {brand.supportEmail}.</p>
    </LegalPage>
  );
}
