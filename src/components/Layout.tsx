import { useState, useEffect } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  UserRound,
  ShoppingCart,
  Menu,
  ChevronDown,
  ArrowRight,
  Leaf,
  Truck,
  Instagram,
  Facebook,
  MessageCircle,
  Wallet,
  Mail,
  Check,
  ShoppingBasket,
  ChevronRight,
} from "lucide-react";
import { useStore } from "../contexts/StoreContext";
import { Brand, Overlay, Eyebrow, Botanical, CurrencySwitcher } from "./UI";
import { api, getError, money } from "../lib/types";
import { CartDrawer } from "../pages/Cart";
import { QuickView } from "./Product";
export function Header() {
  const { settings, count, cartPulse, setOverlay, categories } = useStore();
  const [drop, setDrop] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setDrop(false);
  }, [location.pathname]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="announcement">
        <Leaf size={13} />
        <span>
          {settings?.announcement || "Freshness delivered to your doorstep"}
        </span>
        <i />
        <Link to="/shop">
          Order Today <ArrowRight size={12} />
        </Link>
      </div>
      <header className="header">
        <div className="nav-inner">
          <button
            className="icon-btn mobile-menu"
            onClick={() => setOverlay("menu")}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            <NavLink to="/" end>
              Home
            </NavLink>
            <div className="nav-shop">
              <div className="shop-link">
                <NavLink to="/shop">Shop</NavLink>
                <button
                  aria-label="Show shop categories"
                  aria-expanded={drop}
                  onClick={() => setDrop(!drop)}
                >
                  <ChevronDown size={12} />
                </button>
              </div>
              {drop && (
                <>
                  <button
                    className="dropdown-outside"
                    aria-label="Close category menu"
                    onClick={() => setDrop(false)}
                  />
                  <div className="nav-dropdown">
                    <Link to="/shop">
                      Shop all produce
                      <ArrowRight size={14} />
                    </Link>
                    {categories.map((c) => (
                      <Link key={c.id} to={`/${c.slug}`}>
                        {c.name}
                        <ArrowRight size={14} />
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
            <NavLink to="/fruits">Fruits</NavLink>
            <NavLink to="/vegetables">Vegetables</NavLink>
            <NavLink to="/about">About Us</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
          <div className="nav-actions">
            <CurrencySwitcher />
            <button
              className="icon-btn"
              aria-label="Search products"
              onClick={() => setOverlay("search")}
            >
              <Search size={21} />
            </button>
            <Link
              className="icon-btn account-icon"
              aria-label="Your account"
              to="/account"
            >
              <UserRound size={20} />
            </Link>
            <span className="nav-separator" />
            <button
              className="cart-trigger"
              aria-label={`Open cart, ${count} items`}
              onClick={() => setOverlay("cart")}
            >
              <ShoppingCart
                key={cartPulse}
                className={cartPulse ? "cart-pulse" : ""}
                size={19}
              />
              <span>Cart</span>
              <b>{count}</b>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
function SearchOverlay() {
  const { products, setOverlay } = useStore();
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const matches = products
    .filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
    .slice(0, 5);
  return (
    <Overlay
      title="Search the fresh market"
      kind="search-dialog"
      onClose={() => setOverlay(null)}
    >
      <Eyebrow>Discover the market</Eyebrow>
      <h2>What’s on your list?</h2>
      <form
        className="search-input"
        onSubmit={(e) => {
          e.preventDefault();
          setOverlay(null);
          nav(`/shop?q=${encodeURIComponent(q)}`);
        }}
      >
        <Search size={19} />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search fruits and vegetables…"
          aria-label="Search fruits and vegetables"
        />
        <button aria-label="Show search results">
          <ArrowRight size={20} />
        </button>
      </form>
      <p className="small-label">
        {q ? "Matching produce" : "Explore our favourites"}
      </p>
      <div className="search-list">
        {matches.map((p) => (
          <Link
            key={p.id}
            onClick={() => setOverlay(null)}
            to={`/product/${p.slug}`}
          >
            <img src={p.image} alt="" />
            <div>
              <b>{p.name}</b>
              <small>
                {p.unit} · {money(p.price)}
              </small>
            </div>
            <ChevronRight size={16} />
          </Link>
        ))}
        {!matches.length && (
          <p className="muted">No produce found. Try a different name.</p>
        )}
      </div>
      {matches.length > 0 && (
        <Link
          className="text-link"
          onClick={() => setOverlay(null)}
          to={`/shop?q=${encodeURIComponent(q)}`}
        >
          See all results <ArrowRight size={15} />
        </Link>
      )}
    </Overlay>
  );
}
function MobileMenu() {
  const { setOverlay } = useStore();
  return (
    <Overlay
      title="Navigation"
      kind="drawer menu-drawer"
      onClose={() => setOverlay(null)}
    >
      <Brand />
      <div className="menu-currency">
        <span>Currency</span>
        <CurrencySwitcher />
      </div>
      <div className="menu-links">
        {[
          ["Home", "/"],
          ["Shop all produce", "/shop"],
          ["Fresh Fruits", "/fruits"],
          ["Fresh Vegetables", "/vegetables"],
          ["About Us", "/about"],
          ["Contact Us", "/contact"],
          ["My Account", "/account"],
          ["Track an Order", "/tracking"],
        ].map(([n, u]) => (
          <Link key={u} to={u} onClick={() => setOverlay(null)}>
            {n}
            <ArrowRight size={16} />
          </Link>
        ))}
      </div>
    </Overlay>
  );
}
export function Overlays() {
  const { overlay, toast } = useStore();
  return (
    <>
      {overlay === "cart" && <CartDrawer />}
      {overlay === "menu" && <MobileMenu />}
      {overlay === "search" && <SearchOverlay />}
      <QuickView />
      {toast && (
        <div className="toast" role="status">
          <Leaf size={16} />
          {toast}
        </div>
      )}
    </>
  );
}
export function Newsletter() {
  const [email, setEmail] = useState(""),
    [state, setState] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false);
  return (
    <section className="newsletter">
      <Botanical />
      <div className="container newsletter-inner">
        <div>
          <Eyebrow>Notes from the market</Eyebrow>
          <h2>Stay Fresh With Us</h2>
          <p>
            Seasonal arrivals, special offers and a little fresh inspiration.
          </p>
        </div>
        <div className="newsletter-form">
          {done ? (
            <div className="subscribed">
              <Check size={19} />
              {state}
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  const r = await api<{ message: string }>(
                    "/api/connect",
                    "POST",
                    { kind: "newsletter", email },
                  );
                  setState(r.message);
                  setDone(true);
                } catch (err) {
                  setState(getError(err));
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Mail size={18} />
              <input
                aria-label="Newsletter email address"
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button disabled={busy}>
                {busy ? "Joining…" : "Subscribe"}
                <ArrowRight size={15} />
              </button>
            </form>
          )}
          {state && !done && <p role="alert">{state}</p>}
          <small>
            By subscribing, you agree to our{" "}
            <Link to="/privacy">Privacy Policy</Link>.
          </small>
        </div>
      </div>
    </section>
  );
}
export function Footer() {
  const { settings, categories } = useStore();
  return (
    <footer>
      <div className="container footer-grid">
        <div className="footer-brand">
          <Brand />
          <p>
            Thoughtfully selected fruits and vegetables, from our fresh market
            to your table.
          </p>
          {(settings?.instagram || settings?.facebook) && (
            <div className="socials">
              {settings.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                >
                  <Instagram size={18} />
                </a>
              )}
              {settings.facebook && (
                <a
                  href={settings.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                >
                  <Facebook size={18} />
                </a>
              )}
            </div>
          )}
        </div>
        <div>
          <h4>The Market</h4>
          <Link to="/shop">Shop all produce</Link>
          {categories.map((c) => (
            <Link key={c.id} to={`/${c.slug}`}>
              {c.name}
            </Link>
          ))}
          <Link to="/shop?offer=1">Special offers</Link>
        </div>
        <div>
          <h4>Customer Care</h4>
          <Link to="/contact">Contact us</Link>
          <Link to="/faqs">FAQs & delivery</Link>
          <Link to="/tracking">Track your order</Link>
          <Link to="/returns">Returns & refunds</Link>
        </div>
        <div>
          <h4>Dijla Ravi</h4>
          <Link to="/about">Our story</Link>
          <Link to="/account">My account</Link>
          {settings?.contact_email && (
            <a href={`mailto:${settings.contact_email}`}>
              {settings.contact_email}
            </a>
          )}
          {settings?.contact_phone && (
            <a href={`tel:${settings.contact_phone}`}>
              {settings.contact_phone}
            </a>
          )}
          <Link to="/contact">
            <MessageCircle size={14} />
            Customer support
          </Link>
          {settings?.whatsapp && (
            <a
              href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp support
            </a>
          )}
          {settings?.cod && (
            <span className="payment-note">
              <Wallet size={15} />
              Cash on delivery
            </span>
          )}
        </div>
      </div>
      <div className="footer-bottom container">
        <span>
          © {new Date().getFullYear()} Dijla Ravi Foodstuff Trading LLC
        </span>
        <div>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
          <Link to="/admin">Store admin</Link>
        </div>
      </div>
    </footer>
  );
}
export function DeliveryHint() {
  const { settings } = useStore();
  return (
    <div className="delivery-hint">
      <Truck size={17} />
      <span>
        {settings
          ? `Free delivery on orders of ${money(settings.free_delivery_min)} or more.`
          : "Delivery is calculated at checkout."}
      </span>
    </div>
  );
}
export function MobileCartBar() {
  const { count, subtotal, setOverlay } = useStore();
  const { pathname } = useLocation();
  if (
    !count ||
    ["/checkout", "/cart"].includes(pathname) ||
    pathname.startsWith("/admin")
  )
    return null;
  return (
    <button className="mobile-cart-bar" onClick={() => setOverlay("cart")}>
      <ShoppingBasket size={18} />
      <b>View cart · {count}</b>
      <span>{money(subtotal)}</span>
      <ArrowRight size={16} />
    </button>
  );
}
