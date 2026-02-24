import type { Metadata } from "next";
import Link from "next/link";
import { Shield, ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | VivoJewels",
  description:
    "Learn how VivoJewels collects, uses, and protects your personal information in accordance with Indian law.",
};

const LAST_UPDATED = "23 February 2026";
const EFFECTIVE_DATE = "23 February 2026";

const sections = [
  { id: "information-we-collect", label: "Information We Collect" },
  { id: "how-we-use", label: "How We Use Your Information" },
  { id: "sharing-disclosure", label: "Sharing & Disclosure" },
  { id: "data-security", label: "Data Security" },
  { id: "data-retention", label: "Data Retention" },
  { id: "your-rights", label: "Your Rights" },
  { id: "cookies", label: "Cookies & Tracking" },
  { id: "third-party-links", label: "Third-Party Links" },
  { id: "children", label: "Children's Privacy" },
  { id: "changes", label: "Changes to This Policy" },
  { id: "grievance", label: "Grievance Officer" },
  { id: "contact", label: "Contact Us" },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-secondary/40 border-b border-border">
        <div className="container mx-auto px-4 py-12 lg:py-16">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span>Privacy Policy</span>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-serif font-semibold text-foreground">Privacy Policy</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Last updated: {LAST_UPDATED} &nbsp;·&nbsp; Effective: {EFFECTIVE_DATE}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-10 lg:py-14">
        <div className="mx-auto max-w-4xl lg:grid lg:grid-cols-[220px_1fr] lg:gap-12">

          {/* Sticky TOC — desktop */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-1">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                On this page
              </p>
              {sections.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="block rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </aside>

          {/* Body */}
          <article className="prose prose-sm max-w-none text-foreground prose-headings:font-serif prose-headings:text-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-strong:text-foreground">

            <p className="lead text-base text-muted-foreground leading-relaxed">
              VivoJewels ("<strong>we</strong>", "<strong>us</strong>", or
              "<strong>our</strong>") is committed to protecting the privacy of
              our customers and visitors. This Privacy Policy explains how we
              collect, use, disclose, and protect your personal information
              when you visit our website or place an order with us. It is
              prepared in compliance with the{" "}
              <strong>
                Information Technology Act, 2000 and the IT (Reasonable Security
                Practices and Procedures and Sensitive Personal Data or
                Information) Rules, 2011
              </strong>{" "}
              of India.
            </p>

            <hr className="my-8 border-border" />

            {/* 1 */}
            <section id="information-we-collect">
              <h2>1. Information We Collect</h2>
              <p>We collect the following categories of information:</p>

              <h3>a) Information you provide directly</h3>
              <ul>
                <li><strong>Account information:</strong> name, email address, mobile number, and password (stored in hashed form).</li>
                <li><strong>Delivery address:</strong> street address, city, state, PIN code.</li>
                <li><strong>Payment information:</strong> we do not store card numbers or bank credentials. Payments are processed securely by <strong>Razorpay</strong> (PCI-DSS Level 1 certified). We only retain the transaction reference ID and payment status.</li>
                <li><strong>Order details:</strong> products purchased, quantities, and order history.</li>
                <li><strong>Communications:</strong> messages you send us via email or contact forms, including support queries and feedback.</li>
                <li><strong>Newsletter subscription:</strong> email address, if you opt in.</li>
              </ul>

              <h3>b) Information collected automatically</h3>
              <ul>
                <li><strong>Device and browser data:</strong> IP address, browser type and version, operating system, device identifiers.</li>
                <li><strong>Usage data:</strong> pages visited, time spent, referring URL, click patterns.</li>
                <li><strong>Cookies and similar technologies:</strong> see our <Link href="/cookies">Cookie Policy</Link> for details.</li>
              </ul>

              <h3>c) Sensitive Personal Data (as defined under Indian IT Rules)</h3>
              <p>
                We may collect passwords (hashed), financial information (only the payment reference via Razorpay), and health/physical information only if you voluntarily provide it when requesting customisation. We handle all sensitive personal data with enhanced security measures.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 2 */}
            <section id="how-we-use">
              <h2>2. How We Use Your Information</h2>
              <p>We use your information to:</p>
              <ul>
                <li>Process and fulfil your orders, including sending order confirmations, invoices, and shipping updates.</li>
                <li>Create and manage your account.</li>
                <li>Process payments securely through Razorpay.</li>
                <li>Respond to your customer-service inquiries and resolve disputes.</li>
                <li>Send promotional emails and newsletters — only if you have opted in. You may unsubscribe at any time.</li>
                <li>Improve our website, products, and services through analytics and feedback.</li>
                <li>Comply with legal obligations, including maintaining records as required under the Goods and Services Tax (GST) Act and other applicable Indian laws.</li>
                <li>Prevent fraud, detect security incidents, and protect the safety of our users.</li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 3 */}
            <section id="sharing-disclosure">
              <h2>3. Sharing & Disclosure</h2>
              <p>
                We do <strong>not</strong> sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:
              </p>
              <ul>
                <li>
                  <strong>Service providers:</strong> We share information with trusted third-party vendors who assist us in operating our website and services — including Razorpay (payments), Cloudinary (image storage), logistics partners (for delivery), Resend (transactional email), and cloud-hosting providers. These vendors are contractually obligated to protect your data and use it only for specified purposes.
                </li>
                <li>
                  <strong>Legal requirements:</strong> We may disclose your information when required to do so by law, court order, or government/regulatory authority in India.
                </li>
                <li>
                  <strong>Business transfers:</strong> In the event of a merger, acquisition, or sale of assets, your information may be transferred. We will notify you via email or a prominent notice on the website.
                </li>
                <li>
                  <strong>Protection of rights:</strong> We may share information where we believe disclosure is necessary to protect the rights, property, or safety of VivoJewels, our customers, or others.
                </li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 4 */}
            <section id="data-security">
              <h2>4. Data Security</h2>
              <p>
                We implement reasonable security practices as mandated by the IT (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011. These include:
              </p>
              <ul>
                <li>HTTPS/TLS encryption for all data transmitted between your browser and our servers.</li>
                <li>Passwords are stored using bcrypt hashing — they are never stored in plain text.</li>
                <li>Access to personal data is restricted to authorised personnel on a need-to-know basis.</li>
                <li>Payment card data is never stored on our servers; all transactions are handled by Razorpay's PCI-DSS-compliant infrastructure.</li>
                <li>Regular security reviews of our systems and third-party integrations.</li>
              </ul>
              <p>
                While we take every reasonable precaution, no method of electronic transmission or storage is 100% secure. If you suspect unauthorised access to your account, contact us immediately at{" "}
                <a href="mailto:support@vivojewels.com">support@vivojewels.com</a>.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 5 */}
            <section id="data-retention">
              <h2>5. Data Retention</h2>
              <ul>
                <li><strong>Account data:</strong> retained for as long as your account is active. You may request deletion at any time (subject to legal obligations).</li>
                <li><strong>Order records:</strong> retained for a minimum of <strong>7 years</strong> as required under the GST Act and Indian accounting standards.</li>
                <li><strong>Support communications:</strong> retained for <strong>2 years</strong> after resolution.</li>
                <li><strong>Marketing data:</strong> retained until you unsubscribe or request deletion.</li>
                <li><strong>Server logs:</strong> retained for <strong>90 days</strong> for security and debugging purposes.</li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 6 */}
            <section id="your-rights">
              <h2>6. Your Rights</h2>
              <p>You have the right to:</p>
              <ul>
                <li><strong>Access:</strong> request a copy of the personal information we hold about you.</li>
                <li><strong>Correction:</strong> request that we correct any inaccurate or incomplete information.</li>
                <li><strong>Deletion:</strong> request deletion of your personal data, subject to our legal retention obligations.</li>
                <li><strong>Withdrawal of consent:</strong> withdraw consent for processing at any time (e.g., unsubscribe from marketing emails). This does not affect the lawfulness of processing before withdrawal.</li>
                <li><strong>Grievance redressal:</strong> raise a grievance with our Grievance Officer (details below).</li>
              </ul>
              <p>
                To exercise any of these rights, email us at{" "}
                <a href="mailto:support@vivojewels.com">support@vivojewels.com</a> with the subject line "<em>Privacy Request</em>". We will respond within <strong>30 days</strong>.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 7 */}
            <section id="cookies">
              <h2>7. Cookies & Tracking</h2>
              <p>
                We use cookies and similar technologies to improve your browsing experience, analyse traffic, and personalise content. Please refer to our{" "}
                <Link href="/cookies">Cookie Policy</Link> for full details on what we collect and how to manage your preferences.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 8 */}
            <section id="third-party-links">
              <h2>8. Third-Party Links</h2>
              <p>
                Our website may contain links to third-party websites (e.g., social media platforms). We are not responsible for the privacy practices of those sites and encourage you to review their respective privacy policies.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 9 */}
            <section id="children">
              <h2>9. Children's Privacy</h2>
              <p>
                Our services are not directed at individuals under the age of <strong>18</strong>. We do not knowingly collect personal information from minors. If you believe a minor has provided us with personal information, please contact us and we will delete it promptly.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 10 */}
            <section id="changes">
              <h2>10. Changes to This Policy</h2>
              <p>
                We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. We will notify you of material changes by posting the updated policy on this page with a revised "Last updated" date. Continued use of our services after the effective date constitutes acceptance of the updated policy.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 11 */}
            <section id="grievance">
              <h2>11. Grievance Officer</h2>
              <p>
                In accordance with the <strong>Information Technology Act, 2000</strong> and the rules thereunder, the name and contact details of the Grievance Officer are provided below:
              </p>
              <div className="not-prose rounded-xl border border-border bg-secondary/40 p-5 mt-4">
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                  <dt className="font-medium text-muted-foreground">Name</dt>
                  <dd>Grievance Officer — VivoJewels</dd>
                  <dt className="font-medium text-muted-foreground">Email</dt>
                  <dd><a href="mailto:support@vivojewels.com" className="text-primary hover:underline">support@vivojewels.com</a></dd>
                  <dt className="font-medium text-muted-foreground">Address</dt>
                  <dd>Mumbai, Maharashtra, India</dd>
                  <dt className="font-medium text-muted-foreground">Response time</dt>
                  <dd>Within 30 days of receiving a complaint</dd>
                </dl>
              </div>
            </section>

            <hr className="my-8 border-border" />

            {/* 12 */}
            <section id="contact">
              <h2>12. Contact Us</h2>
              <p>
                If you have questions, concerns, or requests regarding this Privacy Policy or our data practices, please reach out to us:
              </p>
              <ul>
                <li>Email: <a href="mailto:support@vivojewels.com">support@vivojewels.com</a></li>
                <li>Phone: <a href="tel:+919876543210">+91 98765 43210</a></li>
                <li>Address: Mumbai, Maharashtra, India</li>
              </ul>
              <p>
                This policy is governed by the laws of the Republic of India. Any disputes arising out of or related to this policy shall be subject to the exclusive jurisdiction of the courts in <strong>Mumbai, Maharashtra</strong>.
              </p>
            </section>

          </article>
        </div>
      </div>
    </div>
  );
}
