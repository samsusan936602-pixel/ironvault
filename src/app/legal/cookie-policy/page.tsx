import { LegalPage } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Cookie Policy — IRONVAULT" };

export default function CookiePolicyPage() {
  return (
    <LegalPage title="COOKIE POLICY" lastUpdated="January 1, 2026">
      <p className="text-sm text-[#A1A1A6] mb-6">
        This Cookie Policy explains how {siteConfig.legal.companyName} uses cookies and similar tracking technologies on veltisnova.com. By using our website, you consent to the use of cookies as described in this policy.
      </p>

      <h2>1. What Are Cookies?</h2>
      <p>Cookies are small text files placed on your device when you visit a website. They help the website remember information about your visit, such as your preferences, login state, and items in your shopping cart.</p>

      <h2>2. Types of Cookies We Use</h2>

      <h3>Essential Cookies</h3>
      <p>These cookies are necessary for the website to function. They enable core features like shopping cart functionality, user authentication, and security. You cannot opt out of essential cookies.</p>

      <h3>Performance & Analytics Cookies</h3>
      <p>These cookies help us understand how visitors interact with our website, allowing us to improve site performance and user experience. We use Google Analytics for this purpose.</p>

      <h3>Functionality Cookies</h3>
      <p>These cookies remember your preferences, such as language selection and recently viewed products, to provide a more personalized experience.</p>

      <h3>Marketing & Advertising Cookies</h3>
      <p>These cookies are used to deliver relevant advertisements and track the effectiveness of advertising campaigns. We use Meta Pixel and Google Ads for this purpose.</p>

      <h2>3. Third-Party Cookies</h2>
      <p>We use services from third-party providers who may set cookies on your device:</p>
      <ul>
        <li><strong>Payment services:</strong> For secure payment processing</li>
        <li><strong>Google Analytics:</strong> For website analytics</li>
        <li><strong>Meta (Facebook/Instagram):</strong> For advertising and social media integration</li>
        <li><strong>Google Ads:</strong> For remarketing and ad measurement</li>
      </ul>

      <h2>4. Managing Cookies</h2>
      <p>You can control and manage cookies through your browser settings. You can block all cookies, accept only essential cookies, or clear existing cookies. Note that disabling cookies may affect website functionality.</p>
      <ul>
        <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener">Chrome Cookie Settings</a></li>
        <li><a href="https://support.mozilla.org/en-US/kb/cookies-information-websites-store-on-your-computer" target="_blank" rel="noopener">Firefox Cookie Settings</a></li>
        <li><a href="https://support.apple.com/guide/safari/sfri11471/mac" target="_blank" rel="noopener">Safari Cookie Settings</a></li>
      </ul>

      <h2>5. Cookie Consent</h2>
      <p>When you first visit our website, you will see a cookie consent banner. You can choose to accept all cookies or decline non-essential cookies. You can change your preference at any time by clearing your browser cookies and revisiting our site.</p>

      <h2>6. Global Privacy Control (GPC)</h2>
      <p>In compliance with the Colorado Privacy Act, we recognize and respond to Global Privacy Control (GPC) signals. If your browser sends a GPC signal, we will treat it as an opt-out of targeted advertising and the sale of personal data.</p>

      <h2>7. Updates to This Policy</h2>
      <p>We may update this Cookie Policy from time to time. Changes will be posted on this page with an updated "Last Updated" date.</p>

      <h2>8. Contact</h2>
      <p>
        Email: <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a><br />
        {siteConfig.legal.companyName} — {siteConfig.address.city}, {siteConfig.address.state}
      </p>
    </LegalPage>
  );
}
