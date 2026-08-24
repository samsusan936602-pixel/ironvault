import { LegalPage } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Terms of Service — IRONVAULT" };

export default function TermsOfServicePage() {
  return (
    <LegalPage title="TERMS OF SERVICE" lastUpdated="January 1, 2026">
      <p className="text-sm text-[#A1A1A6] mb-6">
        Welcome to IRONVAULT. These Terms of Service ("Terms") govern your use of veltisnova.com (the "Service") operated by {siteConfig.legal.companyName}. By accessing or using our Service, you agree to be bound by these Terms. If you do not agree, please do not use our Service.
      </p>

      <h2>1. Eligibility</h2>
      <p>You must be at least 16 years old to use our Service. By using the Service, you represent and warrant that you meet this age requirement and have the legal capacity to enter into these Terms.</p>

      <h2>2. Account Registration</h2>
      <p>To make purchases or access certain features, you must create an account. You agree to provide accurate, current, and complete information and to update it as needed. You are responsible for maintaining the security of your account credentials and for all activities under your account.</p>

      <h2>3. Orders and Payments</h2>
      <ul>
        <li>All orders are subject to availability and confirmation of the order price.</li>
        <li>We reserve the right to refuse or cancel any order at our discretion.</li>
        <li>Prices are displayed in U.S. Dollars (USD) and are subject to change without notice.</li>
        <li>Colorado sales tax (2.9% state rate plus applicable local jurisdiction taxes) will be applied to orders shipped to Colorado addresses.</li>
        <li>Payment is processed securely at checkout via our payment partners (Stripe, PayPal, Apple Pay).</li>
      </ul>

      <h2>4. Shipping and Returns</h2>
      <p>Please review our <a href="/legal/shipping-policy">Shipping Policy</a> and <a href="/legal/refund-policy">Refund Policy</a> for detailed information about shipping methods, delivery times, and return procedures.</p>

      <h2>5. Intellectual Property</h2>
      <p>All content on this Service, including text, graphics, logos, images, and software, is the property of {siteConfig.legal.companyName} or its licensors and is protected by U.S. and international copyright, trademark, and other intellectual property laws. You may not reproduce, distribute, or create derivative works without our express written permission.</p>

      <h2>6. User Conduct</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Use the Service for any unlawful purpose</li>
        <li>Impersonate another person or entity</li>
        <li>Attempt to gain unauthorized access to our systems</li>
        <li>Use bots, scrapers, or automated tools to access the Service (except as permitted by us)</li>
        <li>Interfere with the proper functioning of the Service</li>
        <li>Post false, misleading, or defamatory content in reviews</li>
      </ul>

      <h2>7. Product Reviews</h2>
      <p>If you submit a product review, you grant us a non-exclusive, royalty-free, perpetual, and worldwide license to use, reproduce, and display your review. You represent that your review is accurate and based on your genuine experience.</p>

      <h2>8. Disclaimer of Warranties</h2>
      <p>The Service and products are provided "AS IS" and "AS AVAILABLE" without warranties of any kind, whether express or implied. We do not guarantee that the Service will be uninterrupted, error-free, or secure. Products are warranted only to the extent provided by their manufacturers.</p>

      <h2>9. Limitation of Liability</h2>
      <p>To the fullest extent permitted by law, {siteConfig.legal.companyName} shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or goodwill, arising from your use of the Service or products purchased through the Service.</p>

      <h2>10. Indemnification</h2>
      <p>You agree to indemnify and hold harmless {siteConfig.legal.companyName} and its officers, directors, employees, and agents from any claims, damages, liabilities, and expenses arising from your use of the Service or violation of these Terms.</p>

      <h2>11. DMCA Notice</h2>
      <p>If you believe content on our Service infringes your copyright, please send a DMCA notice to {siteConfig.email} with the subject line "DMCA Notice." Include the copyrighted work claimed to have been infringed, the location of the infringing material, your contact information, and a good faith statement.</p>

      <h2>12. Governing Law and Dispute Resolution</h2>
      <p>These Terms are governed by the laws of the {siteConfig.legal.governingLaw}, without regard to conflict of law principles. Any disputes arising from these Terms or the Service shall be resolved through binding arbitration administered by the American Arbitration Association in Denver, Colorado. Class action lawsuits are waived to the fullest extent permitted by law.</p>

      <h2>13. Modifications to Terms</h2>
      <p>We may update these Terms at any time. We will post the updated Terms on this page and update the "Last Updated" date. Your continued use of the Service after changes constitutes acceptance of the new Terms.</p>

      <h2>14. Contact</h2>
      <p>
        {siteConfig.legal.companyName}<br />
        {siteConfig.address.street}<br />
        {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}<br />
        Email: <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
      </p>
    </LegalPage>
  );
}
