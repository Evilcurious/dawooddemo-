import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  Trash2,
  ShoppingBasket,
  Truck,
  ShieldCheck,
  Check,
  Wallet,
  Landmark,
  Package,
  MapPin,
} from "lucide-react";
import { useStore } from "../contexts/StoreContext";
import { useAuth } from "../contexts/AuthContext";
import {
  Overlay,
  Quantity,
  Breadcrumb,
  Eyebrow,
  Empty,
  Spinner,
} from "../components/UI";
import { api, money, getError, dateLabel, type Order } from "../lib/types";
function CartLines() {
  const { products, cart, changeCart, cartBusy, setOverlay } = useStore();
  return (
    <div className="cart-lines">
      {products
        .filter((p) => cart[p.id] > 0)
        .map((p) => (
          <article className="cart-line" key={p.id}>
            <Link to={`/product/${p.slug}`} onClick={() => setOverlay(null)}>
              <img src={p.image} alt={p.name} />
            </Link>
            <div className="cart-line-body">
              <Link to={`/product/${p.slug}`} onClick={() => setOverlay(null)}>
                <h3>{p.name}</h3>
              </Link>
              <p>
                {p.unit} <span>·</span> {money(p.price)}
              </p>
              <Quantity
                value={cart[p.id]}
                max={Math.min(99, p.stock)}
                disabled={cartBusy}
                onChange={(n) => void changeCart(p.id, n, "PUT")}
              />
              {cart[p.id] > p.stock && (
                <small className="error-text">
                  Only {p.stock} available. Please update your cart.
                </small>
              )}
            </div>
            <div className="line-end">
              <strong>{money(p.price * cart[p.id])}</strong>
              <button
                className="icon-btn"
                aria-label={`Remove ${p.name}`}
                disabled={cartBusy}
                onClick={() => void changeCart(p.id, 0, "DELETE")}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </article>
        ))}
    </div>
  );
}
function FreeDelivery() {
  const { settings, subtotal } = useStore();
  if (!settings) return null;
  const remaining = Math.max(0, settings.free_delivery_min - subtotal);
  return (
    <div className="free-delivery">
      <span>
        <Truck size={16} />
        {remaining
          ? `${money(remaining)} away from free delivery`
          : "Your order qualifies for free delivery"}
      </span>
      <div>
        <i
          style={{
            width: `${Math.min(100, (subtotal / Math.max(1, settings.free_delivery_min)) * 100)}%`,
          }}
        />
      </div>
    </div>
  );
}
export function CartDrawer() {
  const { setOverlay, count, subtotal } = useStore();
  return (
    <Overlay
      title="Your shopping cart"
      kind="drawer cart-drawer"
      onClose={() => setOverlay(null)}
    >
      <div className="drawer-head">
        <Eyebrow>Your fresh market</Eyebrow>
        <h2>
          Your Cart <small>{count}</small>
        </h2>
      </div>
      {count ? (
        <>
          <FreeDelivery />
          <div className="drawer-scroll">
            <CartLines />
          </div>
          <div className="drawer-foot">
            <div className="totals-line">
              <span>Subtotal</span>
              <strong>{money(subtotal)}</strong>
            </div>
            <p>Delivery is calculated at checkout.</p>
            <Link
              className="btn full"
              to="/checkout"
              onClick={() => setOverlay(null)}
            >
              Proceed to Checkout
              <ArrowRight size={17} />
            </Link>
            <Link
              className="drawer-cart-link"
              to="/cart"
              onClick={() => setOverlay(null)}
            >
              View shopping cart
            </Link>
          </div>
        </>
      ) : (
        <div className="empty">
          <ShoppingBasket size={40} strokeWidth={1.2} />
          <h3>A little room for freshness.</h3>
          <p>Your cart is empty. Explore our market to get started.</p>
          <Link className="btn" to="/shop" onClick={() => setOverlay(null)}>
            Shop the market
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </Overlay>
  );
}
function Summary({ checkout = false }: { checkout?: boolean }) {
  const { settings, subtotal, products, cart, currencyCode } = useStore();
  const fee =
    settings && subtotal < settings.free_delivery_min
      ? settings.delivery_fee
      : 0;
  return (
    <aside className="order-summary panel">
      <Eyebrow>Your selection</Eyebrow>
      <h2>Order Summary</h2>
      {checkout && (
        <div className="summary-lines">
          {products
            .filter((p) => cart[p.id] > 0)
            .map((p) => (
              <div key={p.id}>
                <img src={p.image} alt="" />
                <span>
                  {p.name}
                  <small>
                    {p.unit} × {cart[p.id]}
                  </small>
                </span>
                <b>{money(p.price * cart[p.id])}</b>
              </div>
            ))}
        </div>
      )}
      <div className="totals-line">
        <span>Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      <div className="totals-line">
        <span>Delivery</span>
        <span>{fee ? money(fee) : "Free"}</span>
      </div>
      <div className="totals-line total">
        <strong>Total</strong>
        <strong>{money(subtotal + fee)}</strong>
      </div>
      {currencyCode !== "AED" && (
        <p className="price-note totals-note">
          Shown in {currencyCode} at today&apos;s indicative rate. Your order is
          recorded and charged in AED.
        </p>
      )}
      {!checkout && (
        <Link to="/checkout" className="btn full">
          Proceed to Checkout
          <ArrowRight size={16} />
        </Link>
      )}
      <div className="order-assurance">
        <ShieldCheck size={16} />
        Clear pricing. No hidden fees.
      </div>
    </aside>
  );
}
export function CartPage() {
  const { count, loading } = useStore();
  return (
    <main className="container page">
      <Breadcrumb items={[{ name: "Shopping cart" }]} />
      <Eyebrow>Ready for your table</Eyebrow>
      <h1>Your Shopping Cart</h1>
      {loading ? (
        <Spinner />
      ) : count ? (
        <div className="checkout-layout">
          <section>
            <FreeDelivery />
            <CartLines />
            <Link className="text-link" to="/shop">
              <ArrowLeft size={15} />
              Continue shopping
            </Link>
          </section>
          <Summary />
        </div>
      ) : (
        <Empty title="Your cart is empty">
          Your next fresh find is waiting in the market.
        </Empty>
      )}
    </main>
  );
}
export function Checkout() {
  const { count, loading, settings, cartKey, refreshCart, refresh } =
    useStore();
  const { session } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [method, setMethod] = useState(""),
    [requestId] = useState(() => {
      let id = sessionStorage.getItem("dijla-checkout-request");
      if (!id) {
        id = crypto.randomUUID();
        sessionStorage.setItem("dijla-checkout-request", id);
      }
      return id;
    });
  const payment =
    method || (settings?.cod ? "Cash on delivery" : "Bank transfer");
  if (loading) return <Spinner />;
  if (!count && !busy)
    return (
      <main className="container page">
        <Empty title="Your cart is empty">
          Add some produce before checking out.
        </Empty>
      </main>
    );
  return (
    <main className="container page">
      <Breadcrumb
        items={[{ name: "Shopping cart", to: "/cart" }, { name: "Checkout" }]}
      />
      <Eyebrow>The final step</Eyebrow>
      <h1>Checkout</h1>
      <p className="page-intro">
        Fresh produce, a few details away. No account needed.
      </p>
      <div className="checkout-layout">
        <form
          className="checkout-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const form = Object.fromEntries(new FormData(e.currentTarget));
            try {
              const order = await api<Order>(
                "/api/orders",
                "POST",
                { ...form, cartKey, requestId, payment },
                session?.access_token,
              );
              sessionStorage.removeItem("dijla-checkout-request");
              await Promise.all([refreshCart(), refresh()]);
              navigate(`/order/${order.id}`, { replace: true });
            } catch (err) {
              setError(getError(err));
              setBusy(false);
            }
          }}
        >
          <section className="panel">
            <h2>
              <span className="step-num">01</span>Contact details
            </h2>
            <div className="form-grid">
              <label>
                Full name
                <input
                  name="name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                  placeholder="First and last name"
                />
              </label>
              <label>
                Phone number
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  pattern={"[+0-9\\s\\(\\)\\-]{7,25}"}
                  title="Enter 7 to 15 digits, with an optional country code."
                  required
                  placeholder="+971 50 123 4567"
                />
              </label>
              <label className="wide">
                Email address <em>(optional)</em>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  defaultValue={session?.user.email || ""}
                  placeholder="you@example.com"
                />
              </label>
            </div>
          </section>
          <section className="panel">
            <h2>
              <span className="step-num">02</span>Delivery details
            </h2>
            <div className="form-grid">
              <label className="wide">
                Complete delivery address
                <textarea
                  name="address"
                  required
                  minLength={8}
                  maxLength={500}
                  autoComplete="street-address"
                  placeholder="Building, apartment, street and area"
                  rows={3}
                />
              </label>
              <label className="wide">
                City
                <input
                  name="city"
                  required
                  maxLength={100}
                  autoComplete="address-level2"
                  placeholder="Your delivery city"
                />
              </label>
              <label className="wide">
                Delivery instructions <em>(optional)</em>
                <textarea
                  name="instructions"
                  maxLength={500}
                  placeholder="Anything that will help us find your door?"
                  rows={2}
                />
              </label>
            </div>
            {settings?.delivery_note && (
              <p className="form-note">
                <Truck size={15} />
                {settings.delivery_note}
              </p>
            )}
          </section>
          <section className="panel">
            <h2>
              <span className="step-num">03</span>Payment method
            </h2>
            {settings?.cod && (
              <label
                className={`payment-option ${payment === "Cash on delivery" ? "chosen" : ""}`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="Cash on delivery"
                  checked={payment === "Cash on delivery"}
                  onChange={() => setMethod("Cash on delivery")}
                />
                <Wallet size={20} />
                <span>
                  <b>Cash on delivery</b>
                  <small>Pay when your produce arrives.</small>
                </span>
              </label>
            )}
            {settings?.bank_enabled && (
              <label
                className={`payment-option ${payment === "Bank transfer" ? "chosen" : ""}`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={payment === "Bank transfer"}
                  onChange={() => setMethod("Bank transfer")}
                />
                <Landmark size={20} />
                <span>
                  <b>Bank transfer</b>
                  <small>Use your order number as the payment reference.</small>
                </span>
              </label>
            )}
            {payment === "Bank transfer" && (
              <p className="info-box">{settings?.bank_details}</p>
            )}
          </section>
          <label className="check-label">
            <input type="checkbox" required />{" "}
            <span>
              I agree to the{" "}
              <Link to="/terms" target="_blank">
                Terms & Conditions
              </Link>{" "}
              and{" "}
              <Link to="/privacy" target="_blank">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {error && (
            <p className="error-box" role="alert">
              {error}
            </p>
          )}
          <button className="btn full" disabled={busy}>
            {busy ? "Placing your order…" : "Place Order"}
            <ArrowRight size={17} />
          </button>
        </form>
        <Summary checkout />
      </div>
    </main>
  );
}
export function Confirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null),
    [error, setError] = useState("");
  const { settings } = useStore();
  useEffect(() => {
    api<Order>(`/api/orders?receipt=${encodeURIComponent(id || "")}`)
      .then(setOrder)
      .catch((e) => setError(getError(e)));
  }, [id]);
  if (error)
    return (
      <Empty
        title="We couldn’t open this receipt"
        link="/tracking"
        action="Track your order"
      >
        {error}
      </Empty>
    );
  if (!order) return <Spinner label="Finding your order" />;
  return (
    <main className="container receipt-page">
      <div className="confirmation-mark">
        <Check size={32} />
      </div>
      <Eyebrow>Order received</Eyebrow>
      <h1>Thank you, {order.name.split(" ")[0]}.</h1>
      <p>
        Your fresh selection is on our order list. Keep your order number to
        follow its progress.
      </p>
      <div className="receipt panel">
        <div className="receipt-ref">
          <div>
            <small>ORDER NUMBER</small>
            <b>{order.order_number}</b>
          </div>
          <span className="status-pill">{order.status}</span>
        </div>
        <div className="receipt-meta">
          <span>
            <Package size={16} />
            {dateLabel(order.created_at)}
          </span>
          <span>
            <MapPin size={16} />
            {order.city}
          </span>
        </div>
        {order.items.map((i) => (
          <div className="receipt-item" key={i.id}>
            <span>
              {i.name}
              <small>
                {i.quantity} × {i.unit}
              </small>
            </span>
            <b>{money(i.quantity * i.price)}</b>
          </div>
        ))}
        <div className="totals-line">
          <span>Delivery fee</span>
          <span>{order.delivery_fee ? money(order.delivery_fee) : "Free"}</span>
        </div>
        <div className="totals-line total">
          <b>Total</b>
          <b>{money(order.total)}</b>
        </div>
        <div className="receipt-delivery">
          <h4>Delivery address</h4>
          <p>
            {order.name}
            <br />
            {order.address}, {order.city}
            <br />
            {order.phone}
          </p>
          <h4>Payment</h4>
          <p>{order.payment}</p>
          {order.payment === "Bank transfer" && <p>{settings?.bank_details}</p>}
        </div>
      </div>
      <div className="receipt-buttons">
        <Link className="btn" to={`/tracking?order=${order.order_number}`}>
          Track My Order
          <ArrowRight size={16} />
        </Link>
        <Link className="btn btn-outline" to="/shop">
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}
