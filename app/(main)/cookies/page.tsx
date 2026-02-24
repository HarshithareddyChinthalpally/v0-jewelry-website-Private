import type { Metadata } from "next";
import Link from "next/link";
import { Cookie, ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Cookie Policy | VivoJewels",
  description:
    "Learn how VivoJewels uses cookies and similar technologies on our website, and how you can manage your preferences.",
};

const LAST_UPDATED = "23 February 2026";

const sections = [
  { id: "what-are-cookies", label: "What Are Cookies?" },
  { id: "why-we-use", label: "Why We Use Cookies" },
  { id: "types", label: "Types of Cookies We Use" },
  { id: "third-party", label: "Third-Party Cookies" },
  { id: "manage", label: "Managing Your Preferences" },
  { id: "changes", label: "Changes to This Policy" },
  { id: "contact", label: "Contact Us" },
];

interface CookieRow {
  name: string;
  purpose: string;
  duration: string;
  type: string;
}

const cookieTable: CookieRow[] = [
  {
    name: "auth_token / session",
    purpose: "Keeps you logged in and maintains your session securely.",
    duration: "7 days",
    type: "Essential",
  },
  {
    name: "cart_id",
    purpose: "Remembers items you have added to your shopping cart.",
    duration: "30 days",
    type: "Essential",
  },
  {
    name: "csrf_token",
    purpose: "Protects against cross-site request forgery attacks.",
    duration: "Session",
    type: "Essential",
  },
  {
    name: "__vercel_live_token (dev)",
    purpose: "Used by Vercel's preview deployments. Not present in production.",
    duration: "Session",
    type: "Technical",
  },
  {
    name: "preferences",
    purpose: "Remembers your display preferences (e.g., currency, sort order).",
    duration: "1 year",
    type: "Functional",
  },
  {
    name: "_ga, _gid",
    purpose: "Google Analytics — tracks page visits and user interactions to help us improve the site.",
    duration: "2 years / 24 hours",
    type: "Analytics",
  },
  {
    name: "rzp_*",
    purpose: "Set by Razorpay to facilitate payment processing and fraud prevention.",
    duration: "Session / 1 year",
    type: "Third-party",
  },
];

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-secondary/40 border-b border-border">
        <div className="container mx-auto px-4 py-12 lg:py-16">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span>Cookie Policy</span>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Cookie className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-serif font-semibold text-foreground">Cookie Policy</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Last updated: {LAST_UPDATED}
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
              This Cookie Policy explains what cookies are, how VivoJewels uses
              them on our website, and your choices regarding their use. It
              should be read together with our{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </p>

            <hr className="my-8 border-border" />

            {/* 1 */}
            <section id="what-are-cookies">
              <h2>1. What Are Cookies?</h2>
              <p>
                Cookies are small text files that are placed on your device (computer, tablet, or mobile phone) when you visit a website. They are widely used to make websites work efficiently, remember your preferences, and provide information to website owners.
              </p>
              <p>
                Cookies are not programs and cannot carry viruses or install malware. They simply contain a small amount of data, often including an anonymous unique identifier.
              </p>
              <p>
                In addition to cookies, we may also use similar technologies such as <strong>local storage</strong> and <strong>session storage</strong>, which function in a similar way to store small pieces of data in your browser.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 2 */}
            <section id="why-we-use">
              <h2>2. Why We Use Cookies</h2>
              <p>We use cookies and similar technologies to:</p>
              <ul>
                <li>Keep you securely logged in during your session.</li>
                <li>Remember items in your shopping cart between visits.</li>
                <li>Remember your display preferences to personalise your experience.</li>
                <li>Process payments securely through Razorpay.</li>
                <li>Understand how visitors use our website so we can improve it.</li>
                <li>Measure the effectiveness of our marketing (if applicable).</li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 3 */}
            <section id="types">
              <h2>3. Types of Cookies We Use</h2>

              <h3>a) Strictly Necessary / Essential Cookies</h3>
              <p>
                These cookies are required for the website to function and cannot be disabled. Without them, features like logging in and the shopping cart would not work. They do not store personally identifiable information.
              </p>

              <h3>b) Functional Cookies</h3>
              <p>
                These cookies allow us to remember choices you make (such as your preferred sort order or display settings) and provide enhanced, personalised features. They may be set by us or by third-party providers.
              </p>

              <h3>c) Analytics Cookies</h3>
              <p>
                These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously. We use this data to improve our website's performance and user experience.
              </p>

              <h3>d) Third-Party / Payment Cookies</h3>
              <p>
                Our payment provider, <strong>Razorpay</strong>, sets cookies to facilitate secure payment processing and fraud detection. These are subject to Razorpay's own privacy and cookie policies.
              </p>

              {/* Cookie table */}
              <div className="not-prose mt-6 overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-secondary/60">
                      <th className="px-4 py-3 text-left font-semibold text-foreground">Cookie Name</th>
                      <th className="px-4 py-3 text-left font-semibold text-foreground">Purpose</th>
                      <th className="px-4 py-3 text-left font-semibold text-foreground">Duration</th>
                      <th className="px-4 py-3 text-left font-semibold text-foreground">Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cookieTable.map((row, i) => (
                      <tr
                        key={row.name}
                        className={i % 2 === 0 ? "bg-background" : "bg-secondary/20"}
                      >
                        <td className="px-4 py-3 font-mono text-xs text-foreground align-top whitespace-nowrap">
                          {row.name}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground align-top">
                          {row.purpose}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground align-top whitespace-nowrap">
                          {row.duration}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              row.type === "Essential"
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : row.type === "Analytics"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                                : row.type === "Third-party"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                                : "bg-secondary text-muted-foreground"
                            }`}
                          >
                            {row.type}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <hr className="my-8 border-border" />

            {/* 4 */}
            <section id="third-party">
              <h2>4. Third-Party Cookies</h2>
              <p>
                Some cookies on our site are set by third-party services. We do not control these cookies and they are governed by the respective third party's privacy policy:
              </p>
              <ul>
                <li>
                  <strong>Razorpay:</strong> Payment processing and fraud prevention.{" "}
                  <a
                    href="https://razorpay.com/privacy/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Razorpay Privacy Policy
                  </a>
                </li>
                <li>
                  <strong>Google Analytics (if enabled):</strong> Website traffic analysis.{" "}
                  <a
                    href="https://policies.google.com/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Google Privacy Policy
                  </a>
                </li>
                <li>
                  <strong>Cloudinary:</strong> Image delivery via CDN. May set performance-related cookies.
                </li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 5 */}
            <section id="manage">
              <h2>5. Managing Your Preferences</h2>
              <p>
                You have the right to accept or reject non-essential cookies. You can manage your cookie preferences in the following ways:
              </p>

              <h3>Browser Settings</h3>
              <p>
                Most web browsers allow you to control cookies through their settings. You can typically:
              </p>
              <ul>
                <li>View what cookies have been set.</li>
                <li>Allow or block cookies globally or for specific websites.</li>
                <li>Delete all cookies or specific ones.</li>
              </ul>
              <p>
                Please note that disabling essential cookies will affect the functionality of our website — you may not be able to log in or use the shopping cart.
              </p>
              <p>Browser-specific guides:</p>
              <ul>
                <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer">Google Chrome</a></li>
                <li><a href="https://support.mozilla.org/en-US/kb/enable-and-disable-cookies-website-preferences" target="_blank" rel="noopener noreferrer">Mozilla Firefox</a></li>
                <li><a href="https://support.apple.com/en-in/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer">Apple Safari</a></li>
                <li><a href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge" target="_blank" rel="noopener noreferrer">Microsoft Edge</a></li>
              </ul>

              <h3>Opt-out of Google Analytics</h3>
              <p>
                You can opt out of Google Analytics tracking by installing the{" "}
                <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">
                  Google Analytics Opt-out Browser Add-on
                </a>.
              </p>

              <h3>Indian Legal Context</h3>
              <p>
                While India does not yet have a dedicated cookie-consent law (unlike the EU's ePrivacy Directive), we are committed to transparency about our use of cookies. The <strong>Personal Data Protection Bill</strong> (when enacted) may introduce new requirements, and we will update our practices accordingly.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 6 */}
            <section id="changes">
              <h2>6. Changes to This Policy</h2>
              <p>
                We may update this Cookie Policy from time to time to reflect changes in our cookie practices or legal requirements. We will post the updated policy on this page with a revised "Last updated" date. We encourage you to review this page periodically.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 7 */}
            <section id="contact">
              <h2>7. Contact Us</h2>
              <p>
                If you have any questions about our use of cookies, please contact us:
              </p>
              <ul>
                <li>Email: <a href="mailto:support@vivojewels.com">support@vivojewels.com</a></li>
                <li>Phone: <a href="tel:+919876543210">+91 98765 43210</a></li>
                <li>Address: Mumbai, Maharashtra, India</li>
              </ul>
            </section>

          </article>
        </div>
      </div>
    </div>
  );
}
