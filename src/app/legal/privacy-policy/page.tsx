import { LegalPage } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Privacy Policy — IRONVAULT" };

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="PRIVACY POLICY" lastUpdated="January 1, 2026">
      <p className="text-sm text-[#A1A1A6] mb-6">
        {siteConfig.legal.companyName} ("we", "us", or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website veltisnova.com (the "Service"). We comply with the Colorado Privacy Act (CPA), the California Consumer Privacy Act (CCPA), and other applicable U.S. state privacy laws.
      </p>

      <h2>1. Information We Collect</h2>
      <p>We collect information you provide directly to us, such as when you create an account, make a purchase, subscribe to our newsletter, or contact us. This includes:</p>
      <ul>
        <li><strong>Personal Identifiers:</strong> Name, email address, phone number, shipping/billing address</li>
        <li><strong>Payment Information:</strong> Credit card number, billing details (processed securely via our payment processors; we do not store full card numbers)</li>
        <li><strong>Account Information:</strong> Order history, wishlist, saved addresses, preferences</li>
        <li><strong>Communication Data:</strong> Messages, emails, or other communications you send us</li>
        <li><strong>Usage Data:</strong> IP address, browser type, device information, pages visited, time spent, referring URLs</li>
        <li><strong>Cookie Data:</strong> See our <a href="/legal/cookie-policy">Cookie Policy</a> for details</li>
      </ul>

      <h2>2. How We Use Your Information</h2>
      <ul>
        <li>To process and fulfill orders, including shipping and returns</li>
        <li>To create and manage your account</li>
        <li>To send order confirmations, shipping notifications, and customer service communications</li>
        <li>To send marketing emails (you may opt out at any time)</li>
        <li>To personalize content and product recommendations</li>
        <li>To analyze website usage and improve our Service</li>
        <li>To prevent fraud and ensure security</li>
        <li>To comply with legal obligations</li>
      </ul>

      <h2>3. How We Share Your Information</h2>
      <p>We do not sell your personal data. We may share information with:</p>
      <ul>
        <li><strong>Service Providers:</strong> Payment processors (Stripe, PayPal), shipping carriers (USPS, UPS, FedEx), email service providers, analytics providers</li>
        <li><strong>Legal Authorities:</strong> When required by law, court order, or to protect our rights</li>
        <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
      </ul>

      <h2>4. Your Rights Under the Colorado Privacy Act (CPA)</h2>
      <p>Colorado residents have the following rights regarding their personal data:</p>
      <ul>
        <li><strong>Right to Access:</strong> Request a copy of the personal data we hold about you</li>
        <li><strong>Right to Correct:</strong> Request correction of inaccurate personal data</li>
        <li><strong>Right to Delete:</strong> Request deletion of your personal data</li>
        <li><strong>Right to Data Portability:</strong> Receive your data in a portable, readily usable format</li>
        <li><strong>Right to Opt Out:</strong> Opt out of (a) targeted advertising, (b) sale of personal data, and (c) profiling that produces legal or similarly significant effects</li>
        <li><strong>Right to Universal Opt-Out:</strong> We recognize and respond to Global Privacy Control (GPC) signals</li>
        <li><strong>Right to Non-Discrimination:</strong> We will not discriminate against you for exercising your rights</li>
      </ul>
      <p>To exercise these rights, email us at <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a> with the subject line "Privacy Rights Request." We will respond within 45 days.</p>

      <h2>5. Sensitive Data</h2>
      <p>We do not collect sensitive data (such as racial or ethnic origin, religious beliefs, health data, or biometric data) without your explicit consent. If we require such data, we will obtain your affirmative consent prior to processing.</p>

      <h2>6. Data Retention</h2>
      <p>We retain personal data only as long as necessary to fulfill the purposes outlined in this policy, comply with legal obligations, resolve disputes, and enforce our agreements. Account data is retained until you request deletion. Order data is retained for 7 years for tax and legal compliance.</p>

      <h2>7. Data Security</h2>
      <p>We implement appropriate technical and organizational measures to protect your data, including 256-bit SSL encryption, secure payment processing, and regular security assessments. However, no method of transmission over the Internet is 100% secure.</p>

      <h2>8. Children's Privacy</h2>
      <p>Our Service is not directed to children under 16. We do not knowingly collect personal data from children under 16. If you believe we have collected data from a child, please contact us immediately.</p>

      <h2>9. Third-Party Links</h2>
      <p>Our website may contain links to third-party websites. We are not responsible for the privacy practices or content of these websites. We encourage you to review their privacy policies.</p>

      <h2>10. Changes to This Policy</h2>
      <p>We may update this Privacy Policy from time to time. We will notify you of significant changes by posting the updated policy on this page and updating the "Last Updated" date.</p>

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
