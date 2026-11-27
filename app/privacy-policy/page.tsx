import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { LegalPage, POLICY_UPDATED } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy" updated={POLICY_UPDATED}>
      <p>
        {brand.legalName} (&quot;we&quot;, &quot;us&quot;) respects your privacy and handles personal information in line with the
        Australian Privacy Principles in the <em>Privacy Act 1988</em> (Cth). This policy explains what we collect and why.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Order details:</strong> name, email, phone, shipping and billing address, and what you bought.</li>
        <li><strong>Payment details:</strong> processed securely by Stripe. We never see or store your full card number.</li>
        <li><strong>Website usage:</strong> pages viewed, device and browser info, IP address and cookies (see below).</li>
        <li><strong>Messages:</strong> anything you send to our support team.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To process, ship and support your order, and send order and shipping emails.</li>
        <li>To prevent fraud and keep our store secure.</li>
        <li>To measure and improve our website and advertising.</li>
        <li>To send marketing emails if you've opted in — you can unsubscribe any time.</li>
      </ul>

      <h2>Cookies, analytics & advertising</h2>
      <p>
        We use cookies and similar technologies, including the Meta Pixel and Meta Conversions API, and Google Analytics, to
        understand how visitors use our site and to measure and improve our ads. When you make a purchase, we may share
        limited, hashed (encrypted) contact details such as your email with Meta to measure ad performance. You can control
        cookies in your browser settings and manage ad preferences in your Facebook/Instagram and Google account settings.
      </p>

      <h2>Who we share it with</h2>
      <p>
        We share information only with service providers that help us run the store — payment processing (Stripe), order
        storage (Supabase), email delivery (Resend), hosting (Vercel), shipping and fulfilment partners, and analytics/advertising
        (Meta, Google). Some of these providers store data outside Australia, including in the United States. We don't sell your
        personal information.
      </p>

      <h2>Security & retention</h2>
      <p>We take reasonable steps to protect your information and keep order records only as long as needed for business, tax and legal purposes.</p>

      <h2>Access, correction & complaints</h2>
      <p>
        You can ask to access or correct your personal information, or make a privacy complaint, by emailing {brand.supportEmail}.
        We'll respond within 30 days. If you're not satisfied, you can contact the Office of the Australian Information
        Commissioner (oaic.gov.au).
      </p>
    </LegalPage>
  );
}
