import { LegalPage } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Accessibility Statement — IRONVAULT" };

export default function AccessibilityPage() {
  return (
    <LegalPage title="ACCESSIBILITY STATEMENT" lastUpdated="January 1, 2026">
      <p className="text-sm text-[#A1A1A6] mb-6">
        {siteConfig.legal.companyName} is committed to making veltisnova.com accessible to everyone, including individuals with disabilities. We strive to ensure our website complies with the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA.
      </p>

      <h2>1. Our Commitment</h2>
      <p>We are continuously working to improve the accessibility of our website. Our efforts include:</p>
      <ul>
        <li>Regular accessibility audits and testing</li>
        <li>Keyboard navigation support throughout the site</li>
        <li>Screen reader compatibility (ARIA labels and semantic HTML)</li>
        <li>Color contrast ratios meeting WCAG 2.1 AA standards</li>
        <li>Alt text for all product images and informational graphics</li>
        <li>Resizable text and responsive design</li>
        <li>Support for prefers-reduced-motion media query</li>
      </ul>

      <h2>2. Conformance Status</h2>
      <p>Our website partially conforms with WCAG 2.1 Level AA. We are actively working to address known issues and achieve full conformance.</p>

      <h2>3. Known Limitations</h2>
      <p>While we strive for full accessibility, some areas may still need improvement:</p>
      <ul>
        <li>Some third-party widgets may not be fully accessible</li>
        <li>Some older blog posts may have missing alt text</li>
        <li>Video content may lack closed captions (in progress)</li>
      </ul>

      <h2>4. Assistive Technology Compatibility</h2>
      <p>Our website is tested with the following assistive technologies:</p>
      <ul>
        <li>NVDA (NonVisual Desktop Access) on Windows</li>
        <li>JAWS on Windows</li>
        <li>VoiceOver on macOS and iOS</li>
        <li>TalkBack on Android</li>
        <li>Browser zoom up to 200%</li>
      </ul>

      <h2>5. Feedback</h2>
      <p>If you encounter any accessibility barriers on our website, please let us know. We take all feedback seriously and will work to resolve issues promptly.</p>
      <p>
        Email: <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a><br />
        Phone: {siteConfig.phone}<br />
        Mail: {siteConfig.address.street}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}
      </p>
      <p>We aim to respond to accessibility feedback within 2 business days.</p>

      <h2>6. Accessibility Manager</h2>
      <p>Our accessibility coordinator can be reached at {siteConfig.email}. They are responsible for overseeing our accessibility compliance and addressing user concerns.</p>
    </LegalPage>
  );
}
