import { LegalPage } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Refund Policy — IRONVAULT" };

export default function RefundPolicyPage() {
  return (
    <LegalPage title="REFUND & RETURN POLICY" lastUpdated="January 1, 2026">
      <p className="text-sm text-[#A1A1A6] mb-6">
        At {siteConfig.legal.companyName}, we stand behind our products. If you're not completely satisfied with your purchase, we're here to help. This policy outlines our return, refund, and exchange procedures.
      </p>

      <h2>1. Return Window</h2>
      <p>You may return most items within <strong>7 days</strong> of the delivery date for a full refund. Items must be in their original condition — unused, unworn, and in the original packaging with all tags attached.</p>

      <h2>2. Non-Returnable Items</h2>
      <p>The following items are not eligible for returns:</p>
      <ul>
        <li>Gift cards</li>
        <li>Items marked as "Final Sale" or "Clearance"</li>
        <li>Personalized or custom-engraved items</li>
        <li>Items that have been worn, washed, or altered</li>
        <li>Undergarments and sock packs (for hygiene reasons)</li>
      </ul>

      <h2>3. How to Initiate a Return</h2>
      <ol>
        <li>Email <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a> with your order number and the item(s) you wish to return.</li>
        <li>We will send you a Return Merchandise Authorization (RMA) number and return shipping address within 2 business days.</li>
        <li>Pack the item(s) securely with the RMA number clearly marked on the package.</li>
        <li>Ship the package to the address provided. We recommend using a trackable shipping method.</li>
      </ol>

      <h2>4. Return Shipping Costs</h2>
      <ul>
        <li><strong>Defective or incorrect items:</strong> We cover all return shipping costs.</li>
        <li><strong>Buyer's remorse / change of mind:</strong> The customer is responsible for return shipping costs.</li>
        <li>Original shipping charges are non-refundable.</li>
      </ul>

      <h2>5. Refund Processing</h2>
      <ul>
        <li>Refunds are processed within <strong>5-7 business days</strong> of receiving your returned item(s).</li>
        <li>Refunds are issued to the original payment method.</li>
        <li>Depending on your bank, it may take an additional 3-5 business days for the refund to appear on your statement.</li>
      </ul>

      <h2>6. Exchanges</h2>
      <p>To exchange an item for a different size or color, please follow the return process above and place a new order for the desired item. This ensures faster processing and availability.</p>

      <h2>7. Damaged or Defective Items</h2>
      <p>If you receive a damaged or defective item, please contact us within 7 days of delivery with photos of the damage. We will arrange a free replacement or full refund.</p>

      <h2>8. Restocking Fees</h2>
      <p>A 15% restocking fee may apply to large items such as display stands and garage organizers returned in less-than-original condition. No restocking fee for items returned in perfect condition.</p>

      <h2>9. U.S. Orders Only</h2>
      <p>We sell and ship only within the United States. All refunds are processed in USD.</p>

      <h2>10. Order Cancellations</h2>
      <p>Orders can be cancelled free of charge within 24 hours of placing the order. After 24 hours, the order enters our fulfillment process and cannot be cancelled — you will need to follow the standard return process.</p>

      <h2>11. Contact Us</h2>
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
