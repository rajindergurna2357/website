import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Contact Us" };

export default function Contact() {
  return (
    <LegalPage title="Contact Us">
      <p>We're a small team and we read every message. Most emails are answered within one business day.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-brand bg-white p-5 ring-1 ring-line">
          <h2 className="!mt-0">Email</h2>
          <p className="!mb-0"><a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a></p>
        </div>
        <div className="rounded-brand bg-white p-5 ring-1 ring-line">
          <h2 className="!mt-0">Support hours</h2>
          <p className="!mb-0">{brand.supportHours}</p>
        </div>
        {brand.phone && (
          <div className="rounded-brand bg-white p-5 ring-1 ring-line">
            <h2 className="!mt-0">Phone</h2>
            <p className="!mb-0"><a href={`tel:${brand.phone.replace(/\s/g, "")}`}>{brand.phone}</a></p>
          </div>
        )}
        {brand.address && (
          <div className="rounded-brand bg-white p-5 ring-1 ring-line">
            <h2 className="!mt-0">Business address</h2>
            <p className="!mb-0">{brand.address}</p>
            <p className="!mb-0 text-xs">This is not a returns address — please contact us first to start a return.</p>
          </div>
        )}
      </div>
      <h2>Business details</h2>
      <p>
        {brand.legalName}
        {brand.abn ? ` · ABN ${brand.abn}` : ""}
      </p>
      <p>For order questions, please include your order number (it's in your confirmation email).</p>
    </LegalPage>
  );
}
