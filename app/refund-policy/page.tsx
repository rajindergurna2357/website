import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { LegalPage, POLICY_UPDATED } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Refund & Returns Policy" };

export default function RefundPolicy() {
  const days = brand.guarantee.days;
  return (
    <LegalPage title="Refund & Returns Policy" updated={POLICY_UPDATED}>
      <h2>{brand.guarantee.label}</h2>
      <p>
        We want you to love your order. If you're not happy for any reason, contact us within {days} days of delivery and we'll
        arrange a return for a full refund of the product price.
      </p>

      <h2>How to start a return</h2>
      <ul>
        <li>Email {brand.supportEmail} with your order number and the reason for the return.</li>
        <li>We'll reply within 1–2 business days with return instructions and the return address.</li>
        <li>Please don't send items back without contacting us first — we can't process returns we don't know about.</li>
      </ul>

      <h2>Conditions for change-of-mind returns</h2>
      <ul>
        <li>The item is returned within {days} days of delivery, clean and with all parts.</li>
        <li>Return shipping for change-of-mind returns is paid by the customer.</li>
        <li>Original shipping charges (if any) aren't refundable for change-of-mind returns.</li>
      </ul>

      <h2>Faulty, damaged or incorrect items</h2>
      <p>
        If your item arrives faulty, damaged or not as described, email us with your order number and a photo. We'll send a
        replacement or issue a full refund, and we'll cover any return shipping.
      </p>

      <h2>Refunds</h2>
      <p>
        Once your return is received and inspected we'll email you and process the refund to your original payment method within
        5 business days. Depending on your bank it may take another 5–10 business days to appear.
      </p>

      <h2>Your rights under Australian Consumer Law</h2>
      <p>
        Our goods come with guarantees that cannot be excluded under the Australian Consumer Law. You are entitled to a
        replacement or refund for a major failure and compensation for any other reasonably foreseeable loss or damage. You are
        also entitled to have the goods repaired or replaced if the goods fail to be of acceptable quality and the failure does
        not amount to a major failure. Nothing in this policy limits those rights.
      </p>
    </LegalPage>
  );
}
