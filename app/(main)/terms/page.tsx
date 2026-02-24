import type { Metadata } from "next";
import Link from "next/link";
import { FileText, ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service | VivoJewels",
  description:
    "Read the terms and conditions governing your use of VivoJewels, including ordering, payments, returns, and your rights as a customer.",
};

const LAST_UPDATED = "23 February 2026";
const EFFECTIVE_DATE = "23 February 2026";

const sections = [
  { id: "acceptance", label: "Acceptance of Terms" },
  { id: "eligibility", label: "Eligibility" },
  { id: "account", label: "Your Account" },
  { id: "products-pricing", label: "Products & Pricing" },
  { id: "orders-payment", label: "Orders & Payment" },
  { id: "shipping-delivery", label: "Shipping & Delivery" },
  { id: "returns-refunds", label: "Returns & Refunds" },
  { id: "cancellations", label: "Cancellations" },
  { id: "intellectual-property", label: "Intellectual Property" },
  { id: "user-conduct", label: "User Conduct" },
  { id: "disclaimers", label: "Disclaimers" },
  { id: "limitation-liability", label: "Limitation of Liability" },
  { id: "indemnification", label: "Indemnification" },
  { id: "governing-law", label: "Governing Law & Disputes" },
  { id: "changes", label: "Changes to Terms" },
  { id: "contact", label: "Contact Us" },
];

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-secondary/40 border-b border-border">
        <div className="container mx-auto px-4 py-12 lg:py-16">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span>Terms of Service</span>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-serif font-semibold text-foreground">Terms of Service</h1>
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
              Welcome to VivoJewels. These Terms of Service ("<strong>Terms</strong>") govern
              your access to and use of our website and the purchase of products
              from us. By accessing our website or placing an order, you agree
              to be bound by these Terms and our{" "}
              <Link href="/privacy">Privacy Policy</Link>. Please read them carefully before proceeding.
            </p>

            <hr className="my-8 border-border" />

            {/* 1 */}
            <section id="acceptance">
              <h2>1. Acceptance of Terms</h2>
              <p>
                By using the VivoJewels website (vivojewels.com) or placing an order, you confirm that you have read, understood, and agree to these Terms. If you do not agree, please do not use our services. These Terms constitute a legally binding agreement between you and VivoJewels under the laws of India, including the <strong>Indian Contract Act, 1872</strong>, the <strong>Consumer Protection Act, 2020</strong>, and the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong>.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 2 */}
            <section id="eligibility">
              <h2>2. Eligibility</h2>
              <ul>
                <li>You must be at least <strong>18 years of age</strong> to create an account or place an order.</li>
                <li>If you are under 18, you may only use our services under the supervision of a parent or legal guardian who agrees to be bound by these Terms.</li>
                <li>You must be capable of entering into a legally binding contract under the Indian Contract Act, 1872.</li>
                <li>Our services are currently available only within the territory of India. We do not process international orders.</li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 3 */}
            <section id="account">
              <h2>3. Your Account</h2>
              <ul>
                <li>You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.</li>
                <li>You agree to provide accurate, current, and complete information during registration and to update it as necessary.</li>
                <li>You must notify us immediately at <a href="mailto:support@vivojewels.com">support@vivojewels.com</a> if you suspect any unauthorised access to your account.</li>
                <li>We reserve the right to suspend or terminate accounts that violate these Terms, engage in fraudulent activity, or remain inactive for an extended period.</li>
                <li>One person may not maintain more than one active account.</li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 4 */}
            <section id="products-pricing">
              <h2>4. Products & Pricing</h2>
              <ul>
                <li>
                  <strong>Product descriptions:</strong> We make every effort to accurately display the colours, materials, and dimensions of our jewellery. However, colours may vary slightly depending on your display device. Product images are for illustrative purposes.
                </li>
                <li>
                  <strong>Pricing:</strong> All prices are listed in <strong>Indian Rupees (INR)</strong> and are inclusive of applicable Goods and Services Tax (GST) at <strong>18%</strong> unless otherwise stated.
                </li>
                <li>
                  <strong>Price changes:</strong> We reserve the right to modify prices at any time. The price applicable to your order is the one displayed at the time you place your order.
                </li>
                <li>
                  <strong>Availability:</strong> All products are subject to availability. We reserve the right to discontinue any product at any time without notice.
                </li>
                <li>
                  <strong>Errors:</strong> In the event of a pricing error or typographical mistake, we reserve the right to cancel orders placed at incorrect prices, with a full refund issued promptly.
                </li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 5 */}
            <section id="orders-payment">
              <h2>5. Orders & Payment</h2>
              <h3>Placing an Order</h3>
              <ul>
                <li>An order placed on our website constitutes an offer to purchase a product at the listed price.</li>
                <li>Your order is confirmed only upon receipt of a confirmation email from us. We reserve the right to reject any order for reasons including but not limited to stock unavailability, suspected fraud, or incorrect pricing.</li>
                <li>You will receive an order confirmation with a unique order ID, which you should retain for reference.</li>
              </ul>

              <h3>Payment</h3>
              <ul>
                <li>We accept payments via <strong>Razorpay</strong>, which supports credit cards, debit cards, UPI, net banking, and popular digital wallets.</li>
                <li>All transactions are processed in <strong>INR</strong>.</li>
                <li>Payment is due in full at the time of placing the order. We do not offer credit or deferred payment.</li>
                <li>We do not store your card numbers or bank account details. All payment data is handled by Razorpay's PCI-DSS Level 1 certified infrastructure.</li>
                <li>In case of a failed payment, your order will not be processed. Please retry or contact your bank.</li>
              </ul>

              <h3>GST Invoice</h3>
              <p>
                A GST-compliant invoice will be issued for every order and sent to your registered email address.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 6 */}
            <section id="shipping-delivery">
              <h2>6. Shipping & Delivery</h2>
              <ul>
                <li><strong>Free shipping</strong> is available on orders above <strong>₹999</strong>. A flat shipping charge of <strong>₹99</strong> applies to orders below this threshold.</li>
                <li>We currently ship only within India.</li>
                <li>Estimated delivery times are provided at checkout and are indicative only. We are not liable for delays caused by courier partners, natural disasters, strikes, or other events beyond our control.</li>
                <li>You are responsible for providing an accurate and complete delivery address. We are not liable for failed deliveries due to incorrect address information.</li>
                <li>Risk of loss and title for products pass to you upon delivery to the address specified in your order.</li>
                <li>If a package is undeliverable and returned to us, we will contact you to arrange re-shipment (additional shipping charges may apply).</li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 7 */}
            <section id="returns-refunds">
              <h2>7. Returns & Refunds</h2>

              <div className="not-prose my-4 rounded-xl border border-destructive/30 bg-destructive/5 px-5 py-4">
                <p className="text-sm font-semibold text-foreground mb-1">Important — Please Read Before Purchasing</p>
                <p className="text-sm text-muted-foreground">
                  VivoJewels operates a <strong className="text-foreground">strict no-return policy</strong> except in the single circumstance described below. We strongly encourage all customers to record a continuous, unedited unboxing video upon receiving their order.
                </p>
              </div>

              <h3>The Only Condition Under Which a Return is Accepted</h3>
              <p>
                A return will be considered <strong>only if both of the following conditions are met simultaneously</strong>:
              </p>
              <ol>
                <li>
                  <strong>Unboxing video is available:</strong> You must have recorded a continuous, unedited video of the package being opened from the moment the sealed parcel is first handled. The video must clearly show the outer packaging, the seal being broken, and the product being revealed.
                </li>
                <li>
                  <strong>Product was damaged before unboxing:</strong> The video must clearly show that the product was already damaged, broken, or defective at the moment it was removed from the packaging — i.e., the damage occurred in transit and was not caused by the customer after opening.
                </li>
              </ol>
              <p>
                Returns will <strong>not</strong> be accepted under any other circumstance, including but not limited to: change of mind, size or colour preference, minor variations from product images, or damage that cannot be evidenced by an unboxing video.
              </p>

              <h3>How to Raise a Return Request</h3>
              <ol>
                <li>Email us at <a href="mailto:support@vivojewels.com">support@vivojewels.com</a> within <strong>48 hours</strong> of delivery.</li>
                <li>Include your order number, a clear description of the damage, and attach or link the unboxing video.</li>
                <li>We will review the video and respond within <strong>3 business days</strong>.</li>
                <li>If the claim is approved, we will arrange a reverse pickup and process a <strong>full refund</strong> to your original payment method within <strong>7–10 business days</strong> after the product is received and inspected.</li>
              </ol>

              <h3>No Exchanges</h3>
              <p>
                We do not offer product exchanges. If a return is approved under the above policy, a refund will be issued. You are welcome to place a new order.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 8 */}
            <section id="cancellations">
              <h2>8. Cancellations</h2>
              <ul>
                <li>You may cancel your order within <strong>6 hours</strong> of placing it, provided it has not yet been dispatched.</li>
                <li>To cancel, contact us immediately at <a href="mailto:support@vivojewels.com">support@vivojewels.com</a> or call <a href="tel:+919876543210">+91 98765 43210</a> with your order ID.</li>
                <li>Once an order has been shipped, it cannot be cancelled. Refer to our Returns policy for post-delivery claims.</li>
                <li>Refunds for cancelled orders will be processed within <strong>5–7 business days</strong>.</li>
                <li>We reserve the right to cancel orders due to stock unavailability, payment issues, or suspected fraud. You will be notified and refunded in full.</li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 9 */}
            <section id="intellectual-property">
              <h2>9. Intellectual Property</h2>
              <p>
                All content on this website — including but not limited to text, images, graphics, logos, jewellery designs, and software — is the property of VivoJewels and is protected under the <strong>Copyright Act, 1957</strong> and other applicable Indian intellectual property laws. You may not reproduce, distribute, display, or create derivative works from our content without our prior written consent.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 10 */}
            <section id="user-conduct">
              <h2>10. User Conduct</h2>
              <p>You agree not to:</p>
              <ul>
                <li>Use our website for any unlawful purpose or in violation of any Indian law.</li>
                <li>Attempt to gain unauthorised access to our systems or another user's account.</li>
                <li>Post or transmit harmful, offensive, or fraudulent content.</li>
                <li>Use automated tools (bots, scrapers) to access or extract data from our website without permission.</li>
                <li>Impersonate any person or entity, or misrepresent your affiliation with any person or entity.</li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 11 */}
            <section id="disclaimers">
              <h2>11. Disclaimers</h2>
              <ul>
                <li>Our website and services are provided on an "<strong>as is</strong>" and "<strong>as available</strong>" basis without warranties of any kind, either express or implied, to the fullest extent permitted by law.</li>
                <li>We do not warrant that our website will be uninterrupted, error-free, or free of viruses or other harmful components.</li>
                <li>Jewellery images are for illustrative purposes only. Minor variations in colour, finish, and dimensions are normal for handcrafted items.</li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 12 */}
            <section id="limitation-liability">
              <h2>12. Limitation of Liability</h2>
              <p>
                To the maximum extent permitted by applicable Indian law, VivoJewels shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of our services or the purchase of our products. Our total liability to you for any claim arising out of or related to these Terms or your use of our services shall not exceed the amount you paid for the relevant order.
              </p>
              <p>
                Nothing in these Terms limits our liability for death or personal injury caused by our negligence, fraud, or any other liability that cannot be excluded under applicable Indian law, including the Consumer Protection Act, 2020.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 13 */}
            <section id="indemnification">
              <h2>13. Indemnification</h2>
              <p>
                You agree to indemnify and hold harmless VivoJewels, its owners, employees, and agents from any claim, demand, loss, liability, or expense (including legal fees) arising out of your violation of these Terms or applicable law, or your infringement of any third-party rights.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 14 */}
            <section id="governing-law">
              <h2>14. Governing Law & Dispute Resolution</h2>
              <ul>
                <li>These Terms are governed by and construed in accordance with the laws of the <strong>Republic of India</strong>.</li>
                <li>Any dispute, claim, or controversy arising out of or relating to these Terms or your use of our services shall first be attempted to be resolved amicably through negotiation.</li>
                <li>If not resolved within 30 days, the dispute shall be subject to the exclusive jurisdiction of the courts in <strong>Mumbai, Maharashtra, India</strong>.</li>
                <li>You may also approach the <strong>National Consumer Disputes Redressal Commission (NCDRC)</strong> or the appropriate State/District Consumer Forum under the Consumer Protection Act, 2020.</li>
              </ul>
            </section>

            <hr className="my-8 border-border" />

            {/* 15 */}
            <section id="changes">
              <h2>15. Changes to Terms</h2>
              <p>
                We reserve the right to update or modify these Terms at any time. We will notify you of material changes by posting the updated Terms on this page with a revised "Last updated" date. Your continued use of our services after any changes constitutes your acceptance of the new Terms.
              </p>
            </section>

            <hr className="my-8 border-border" />

            {/* 16 */}
            <section id="contact">
              <h2>16. Contact Us</h2>
              <p>
                For any questions, complaints, or concerns regarding these Terms of Service, please contact us:
              </p>
              <div className="not-prose rounded-xl border border-border bg-secondary/40 p-5 mt-4">
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                  <dt className="font-medium text-muted-foreground">Business</dt>
                  <dd>VivoJewels</dd>
                  <dt className="font-medium text-muted-foreground">Email</dt>
                  <dd><a href="mailto:support@vivojewels.com" className="text-primary hover:underline">support@vivojewels.com</a></dd>
                  <dt className="font-medium text-muted-foreground">Phone</dt>
                  <dd><a href="tel:+919876543210" className="text-primary hover:underline">+91 98765 43210</a></dd>
                  <dt className="font-medium text-muted-foreground">Address</dt>
                  <dd>Mumbai, Maharashtra, India</dd>
                </dl>
              </div>
            </section>

          </article>
        </div>
      </div>
    </div>
  );
}
