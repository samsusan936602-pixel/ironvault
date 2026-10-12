import { LegalPage } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Shipping Policy — IRONVAULT" };

export default function ShippingPolicyPage() {
  return (
    <LegalPage title="SHIPPING POLICY" lastUpdated="January 1, 2026">
      <p className="text-sm text-[#A1A1A6] mb-6">
        We ship only within the United States. This policy outlines our shipping methods, costs, and delivery timelines.
      </p>

      <h2>1. Processing Time</h2>
      <p>Orders are processed within <strong>1-2 business days</strong> (Monday through Friday, excluding U.S. holidays). Orders placed after 2:00 PM MST or on weekends will be processed the next business day.</p>

      <h2>2. Shipping Methods & Rates</h2>
      <table className="w-full text-sm border border-[#1A1A1D]">
        <thead>
          <tr className="bg-[#1A1A1D]">
            <th className="text-left p-3 text-[#A1A1A6] uppercase text-xs">Method</th>
            <th className="text-left p-3 text-[#A1A1A6] uppercase text-xs">Delivery Time</th>
            <th className="text-left p-3 text-[#A1A1A6] uppercase text-xs">Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-[#1A1A1D]"><td className="p-3 text-[#E5E5E7]">Standard (USPS/UPS)</td><td className="p-3 text-[#A1A1A6]">3-5 Business Days</td><td className="p-3 text-[#FF6B1A]">$7.95 (FREE over $99)</td></tr>
          <tr className="border-t border-[#1A1A1D]"><td className="p-3 text-[#E5E5E7]">Expedited (UPS 2-Day)</td><td className="p-3 text-[#A1A1A6]">2 Business Days</td><td className="p-3 text-[#FF6B1A]">$19.95</td></tr>
          <tr className="border-t border-[#1A1A1D]"><td className="p-3 text-[#E5E5E7]">Overnight (FedEx)</td><td className="p-3 text-[#A1A1A6]">1 Business Day</td><td className="p-3 text-[#FF6B1A]">$34.95</td></tr>
        </tbody>
      </table>

      <h2>3. Free Shipping</h2>
      <p>Free standard shipping is offered on all U.S. orders totaling $99 or more before tax. This offer is automatically applied at checkout and does not require a promo code.</p>

      <h2>4. Delivery Area</h2>
      <p>We ship only to addresses within the United States. International addresses are not accepted at checkout.</p>

      <h2>5. Shipping Restrictions</h2>
      <p>We do not ship to P.O. Boxes for expedited or overnight orders (physical address required). We do not ship to APO/FPO/DPO addresses for overnight orders.</p>

      <h2>6. Order Tracking</h2>
      <p>Once your order ships, you will receive an email with a tracking number. You can track your order through the carrier's website. Please allow up to 24 hours for tracking information to update.</p>

      <h2>7. Lost or Delayed Packages</h2>
      <p>If your package is delayed beyond the estimated delivery window, please contact us. If a package is confirmed lost by the carrier, we will send a replacement or issue a full refund. We are not responsible for packages delivered to the wrong address due to customer error.</p>

      <h2>8. Address Changes</h2>
      <p>If you need to change your shipping address, please contact us within 12 hours of placing your order. We cannot guarantee address changes after the order has entered fulfillment.</p>

      <h2>9. Sales Tax</h2>
      <p>The sales tax amount currently charged at checkout is $0.00. Your order summary shows all charges before you pay.</p>

      <h2>10. Contact</h2>
      <p>
        {siteConfig.legal.companyName}<br />
        {siteConfig.address.street}<br />
        {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}<br />
        Email: <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a><br />
        Phone: {siteConfig.phone}
      </p>
    </LegalPage>
  );
}
