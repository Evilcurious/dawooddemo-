import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  Check,
  MapPin,
  Mail,
  Phone,
  MessageCircle,
  Leaf,
  Package,
  Truck,
  ShoppingBasket,
  Star,
} from "lucide-react";
import { useStore } from "../contexts/StoreContext";
import { Breadcrumb, Eyebrow, Botanical } from "../components/UI";
import { api, money, dateLabel, getError, type Order } from "../lib/types";
export function About() {
  return (
    <main>
      <div className="container page">
        <Breadcrumb items={[{ name: "About us" }]} />
        <div className="about-layout">
          <div>
            <Eyebrow>Our story</Eyebrow>
            <h1>
              Good food starts
              <br />
              with <em>freshness.</em>
            </h1>
            <p className="lead">
              Welcome to Dijla Ravi Foodstuff Trading LLC. A fresh market built
              around the simple pleasure of eating well.
            </p>
            <p>
              From vibrant fruit to everyday vegetables, our collection brings
              the produce aisle to your doorstep. We believe choosing your
              groceries should feel as considered as the meals you make with
              them.
            </p>
            <p>
              Browse clearly labelled pack sizes, see the price before you
              order, and choose the quantity that works for your table.
            </p>
            <Link className="btn" to="/shop">
              Explore our market
              <ArrowRight size={16} />
            </Link>
          </div>
          <img
            src="/images/hero.webp"
            alt="The Dijla Ravi fresh produce collection"
          />
        </div>
      </div>
    </main>
  );
}
export function Contact() {
  const { settings } = useStore();
  const [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [error, setError] = useState("");
  return (
    <main className="container page">
      <Breadcrumb items={[{ name: "Contact us" }]} />
      <Eyebrow>Customer care</Eyebrow>
      <h1>Let’s Talk Fresh.</h1>
      <p className="page-intro">
        A question about produce, delivery or your order? We’re here to help.
      </p>
      <div className="contact-layout">
        <div className="contact-card">
          <Botanical />
          <MessageCircle size={29} strokeWidth={1.3} />
          <h2>Get in touch</h2>
          <p>
            Send your question to our store team using the form. For order
            enquiries, include your order number.
          </p>
          {settings?.contact_email && (
            <a href={`mailto:${settings.contact_email}`}>
              <Mail size={17} />
              {settings.contact_email}
            </a>
          )}
          {settings?.contact_phone && (
            <a href={`tel:${settings.contact_phone}`}>
              <Phone size={17} />
              {settings.contact_phone}
            </a>
          )}
          {settings?.whatsapp && (
            <a
              href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
              rel="noreferrer"
              target="_blank"
            >
              <MessageCircle size={17} />
              Chat on WhatsApp
            </a>
          )}
          <Link to="/tracking">
            <Package size={17} />
            Track an existing order
            <ArrowRight size={15} />
          </Link>
          <Link to="/faqs">
            <Leaf size={17} />
            Visit our FAQs
            <ArrowRight size={15} />
          </Link>
        </div>
        <div className="panel">
          {done ? (
            <div className="success-state">
              <Check size={28} />
              <h2>Message received</h2>
              <p>
                Your message has been saved for our customer care team. We’ll
                use the email you provided to respond.
              </p>
              <button className="text-link" onClick={() => setDone(false)}>
                Send another message
                <ArrowRight size={15} />
              </button>
            </div>
          ) : (
            <form
              className="stack-form"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                setError("");
                try {
                  await api("/api/connect", "POST", {
                    kind: "contact",
                    ...Object.fromEntries(new FormData(e.currentTarget)),
                  });
                  setDone(true);
                } catch (err) {
                  setError(getError(err));
                } finally {
                  setBusy(false);
                }
              }}
            >
              <h2>Send a message</h2>
              <label>
                Your name
                <input
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={100}
                  placeholder="Full name"
                />
              </label>
              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                />
              </label>
              <label>
                How can we help?
                <textarea
                  name="body"
                  required
                  minLength={5}
                  maxLength={2500}
                  rows={5}
                  placeholder="Tell us a little about your enquiry…"
                />
              </label>
              {error && (
                <p role="alert" className="error-box">
                  {error}
                </p>
              )}
              <button disabled={busy} className="btn">
                {busy ? "Sending…" : "Send Message"}
                <ArrowRight size={16} />
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
export function FAQs() {
  const { settings } = useStore();
  const items = [
    [
      "How do I place an order?",
      "Browse the market, choose your quantities and add produce to your cart. At checkout, enter your delivery details, choose a payment method and place your order. You do not need an account.",
    ],
    [
      "How much does delivery cost?",
      settings
        ? `Standard delivery is ${money(settings.delivery_fee)}. Orders of ${money(settings.free_delivery_min)} or more qualify for free delivery. Your exact delivery fee is shown before you place your order.`
        : "Your delivery fee is shown in the order summary before checkout.",
    ],
    [
      "When and where will my order be delivered?",
      settings?.delivery_note ||
        "Enter your city and complete address at checkout. Our team will confirm the delivery arrangements using your contact details. Contact us before ordering if you need a specific delivery time.",
    ],
    [
      "What payment methods can I use?",
      `The checkout displays all currently available payment methods.${settings?.cod ? " Cash on delivery is available." : ""}${settings?.bank_enabled ? " Bank transfer is also available, with instructions provided at checkout." : ""}`,
    ],
    [
      "How do I track my order?",
      "Open Track your order and enter the order number from your confirmation page along with the phone number used at checkout. Signed-in customers can also find orders in My Account.",
    ],
    [
      "What if something is wrong with my produce?",
      "Contact our customer care team as soon as possible with your order number and a description of the issue. Keep the product and its packaging if practical, so our team can assess a replacement or refund.",
    ],
    [
      "How can I leave a review?",
      "Track a delivered order using its order number and phone number. Select a purchased product, add a rating and share your experience. Only verified purchase reviews are eligible for publication.",
    ],
  ];
  return (
    <main className="container page narrow">
      <Breadcrumb items={[{ name: "FAQs" }]} />
      <Eyebrow>A little guidance</Eyebrow>
      <h1>Frequently Asked Questions</h1>
      <p className="page-intro">
        Everything you need to know about shopping our fresh market.
      </p>
      <div className="faq-list">
        {items.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <ChevronDown size={18} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <div className="help-strip">
        <div>
          <h3>Still have a question?</h3>
          <p>Our store team can help.</p>
        </div>
        <Link className="btn btn-outline" to="/contact">
          Contact Us <ArrowRight size={15} />
        </Link>
      </div>
    </main>
  );
}
const policies: Record<
  string,
  { title: string; intro: string; sections: [string, string][] }
> = {
  privacy: {
    title: "Privacy Policy",
    intro:
      "How we handle the information you share with Dijla Ravi Foodstuff Trading LLC.",
    sections: [
      [
        "Information we collect",
        "We collect the name, telephone number, delivery address, city, payment choice and order details you enter at checkout. Email is optional for guest orders. Account authentication is provided by Supabase; passwords are not visible to store staff.",
      ],
      [
        "How we use your information",
        "Your details are used to fulfil and track orders, respond to customer enquiries, maintain inventory and administer your account. If you subscribe to our newsletter, your email is stored separately as a subscription.",
      ],
      [
        "Cart and account storage",
        "A random basket identifier is stored in your browser so your cart is available when you return. Signed-in sessions use browser storage. Clearing local storage removes this device’s access to its guest cart.",
      ],
      [
        "Access and service providers",
        "Authorised store administrators can access order and support information. Our hosting, database and authentication providers process information needed to operate this website. We do not sell your personal information.",
      ],
      [
        "Your choices",
        "Use the contact form to request access, correction, deletion or newsletter removal. Include the email address or order reference concerned. We may need to verify your identity and retain records required for accounting or legal purposes.",
      ],
    ],
  },
  terms: {
    title: "Terms & Conditions",
    intro:
      "The terms that apply when browsing and ordering from our fresh market.",
    sections: [
      [
        "Products and prices",
        "Product prices are shown in AED, with the applicable pack size displayed on each product page. Produce may naturally vary in size, colour and appearance. Images illustrate the listed variety.",
      ],
      [
        "Placing an order",
        "Provide accurate contact and delivery details. The order summary shows your items, quantities, delivery charge and final total. Availability and pricing are checked when you place the order. Your confirmation page contains your order reference.",
      ],
      [
        "Payment and delivery",
        "Select one of the payment methods available at checkout. Cash-on-delivery orders are payable on receipt. For bank transfer, use only the instructions displayed with your order. Delivery arrangements are confirmed by the store team.",
      ],
      [
        "Changes and cancellations",
        "Contact customer care with your order number as soon as possible if you need to change or cancel an order. Changes may not be possible once packing or delivery has begun.",
      ],
      [
        "Concerns and refunds",
        "If your produce arrives damaged, incorrect or unsuitable, contact the team promptly. We will assess the issue and agree an appropriate resolution. Nothing in these terms limits your statutory consumer rights.",
      ],
    ],
  },
  returns: {
    title: "Returns & Refunds",
    intro: "If your fresh order is not quite right, let us know.",
    sections: [
      [
        "Report an issue",
        "Use our contact form and include your order number, the product concerned and a description of the issue. Please report concerns promptly, as fresh produce is perishable.",
      ],
      [
        "Damaged or incorrect items",
        "Keep the item and packaging if practical. Our team will review the order and may request further details to help assess the condition of the produce.",
      ],
      [
        "Finding a resolution",
        "Depending on the issue, our team will discuss an appropriate replacement or refund. A refund is not automatically issued by the website. The team will confirm the method and timing directly with you.",
      ],
      [
        "Before dispatch",
        "For a change of address, quantity adjustment or cancellation, contact us as soon as you can. We will confirm what is possible based on the order’s fulfilment stage. Your statutory rights are unaffected.",
      ],
    ],
  },
};
export function Policy({ kind }: { kind: string }) {
  const p = policies[kind];
  return (
    <main className="container page narrow">
      <Breadcrumb items={[{ name: p.title }]} />
      <Eyebrow>Customer information</Eyebrow>
      <h1>{p.title}</h1>
      <p className="page-intro">{p.intro}</p>
      <div className="policy-copy">
        {p.sections.map(([h, b]) => (
          <section key={h}>
            <h2>{h}</h2>
            <p>{b}</p>
          </section>
        ))}
      </div>
      <Link className="btn btn-outline" to="/contact">
        Contact Customer Care
        <ArrowRight size={16} />
      </Link>
    </main>
  );
}
export function Tracking() {
  const [params] = useSearchParams();
  const [order, setOrder] = useState<Order | null>(null),
    [tel, setTel] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [reviewDone, setReviewDone] = useState("");
  const stages = [
    "Pending",
    "Confirmed",
    "Packing",
    "Out for delivery",
    "Delivered",
  ];
  return (
    <main className="container page narrow">
      <Breadcrumb items={[{ name: "Order tracking" }]} />
      <Eyebrow>From our market to you</Eyebrow>
      <h1>Track Your Order</h1>
      <p className="page-intro">
        Enter your order number and checkout phone number for the latest update.
      </p>
      <form
        className="panel stack-form"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          setOrder(null);
          setReviewDone("");
          const data = Object.fromEntries(new FormData(e.currentTarget));
          try {
            setOrder(await api<Order>("/api/orders?mode=track", "POST", data));
            setTel(String(data.phone));
          } catch (err) {
            setError(getError(err));
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="form-grid">
          <label>
            Order number
            <input
              name="order_number"
              defaultValue={params.get("order") || ""}
              required
              placeholder="DR-XXXXXXXXXX"
            />
          </label>
          <label>
            Phone number
            <input
              name="phone"
              type="tel"
              required
              placeholder="Phone used at checkout"
            />
          </label>
        </div>
        <button className="btn" disabled={busy}>
          <Package size={16} />
          {busy ? "Finding your order…" : "Track Order"}
        </button>
        {error && (
          <p role="alert" className="error-box">
            {error}
          </p>
        )}
      </form>
      {order && (
        <div className="tracking-result panel">
          <div className="receipt-ref">
            <div>
              <small>YOUR ORDER</small>
              <b>{order.order_number}</b>
            </div>
            <span className="status-pill">{order.status}</span>
          </div>
          <p>
            {dateLabel(order.created_at)} · {order.city}
          </p>
          {order.status !== "Cancelled" && (
            <ol className="timeline">
              {stages.map((s, i) => (
                <li
                  key={s}
                  className={
                    i <= stages.indexOf(order.status) ? "complete" : ""
                  }
                >
                  <span>
                    {i <= stages.indexOf(order.status) ? (
                      <Check size={13} />
                    ) : (
                      i + 1
                    )}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          )}
          {order.items.map((i) => (
            <div className="receipt-item" key={i.id}>
              <span>
                {i.name}
                <small>
                  {i.quantity} × {i.unit}
                </small>
              </span>
              <b>{money(i.price * i.quantity)}</b>
            </div>
          ))}
          <div className="totals-line total">
            <b>Order total</b>
            <b>{money(order.total)}</b>
          </div>
          <p className="form-note">
            <Truck size={16} />
            {order.payment}
          </p>
          {order.status === "Delivered" && (
            <form
              className="stack-form review-form"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  const r = await api<{ message: string }>(
                    "/api/connect",
                    "POST",
                    {
                      ...Object.fromEntries(new FormData(e.currentTarget)),
                      kind: "review",
                      order_number: order.order_number,
                      phone: tel,
                    },
                  );
                  setReviewDone(r.message);
                } catch (err) {
                  setReviewDone(getError(err));
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Eyebrow>Verified purchase</Eyebrow>
              <h2>Share a customer note</h2>
              <label>
                Product
                <select name="product_id">
                  {order.items.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Rating
                <select name="rating">
                  {[5, 4, 3, 2, 1].map((v) => (
                    <option key={v} value={v}>
                      {v} {v === 1 ? "star" : "stars"}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Your review
                <textarea name="body" required maxLength={1500} rows={3} />
              </label>
              <button className="btn" disabled={busy}>
                <Star size={15} />
                Submit Review
              </button>
              {reviewDone && (
                <p role="status" className="info-box">
                  {reviewDone}
                </p>
              )}
            </form>
          )}
        </div>
      )}
      <div className="tracking-help">
        <MapPin size={16} />
        <span>Need help finding your order?</span>
        <Link to="/contact">Contact us</Link>
      </div>
    </main>
  );
}
