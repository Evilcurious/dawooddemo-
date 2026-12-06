import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useCurrency, formatMoney, CURRENCIES } from "../lib/currency";
import { useStore } from "../contexts/StoreContext";
import {
  ArrowRight,
  Leaf,
  Minus,
  Plus,
  X,
  LoaderCircle,
  ChevronRight,
  ShoppingBasket,
} from "lucide-react";
export function Brand({ light = false }: { light?: boolean }) {
  const { settings } = useStore();
  const name = settings?.brand_name?.trim() || "Dijla Ravi";
  const tagline =
    settings?.brand_tagline?.trim() || "FOODSTUFF TRADING LLC";
  const logo = settings?.logo_image?.trim() || "/images/logo.webp";
  return (
    <Link
      to="/"
      className={`brand ${light ? "brand-light" : ""}`}
      aria-label={`${name} home`}
    >
      <img src={logo} alt={`${name} logo`} width="60" height="60" />
      <span>
        <b>{name}</b>
        <small>{tagline}</small>
      </span>
    </Link>
  );
}

/* ------------------------------------------------------------ currency */

/**
 * Public currency switcher. Changes display only — every order is recorded in
 * AED server-side, so this cannot alter what a customer is charged.
 */
export function CurrencySwitcher({ compact = false }: { compact?: boolean }) {
  const { code, currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div className={`currency-select ${compact ? "compact" : ""}`} ref={ref}>
      <button
        type="button"
        className="currency-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Currency: ${currency.label}. Change currency`}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{currency.code}</span>
        <ChevronRight size={13} className="currency-caret" />
      </button>
      {open && (
        <ul className="currency-menu" role="listbox" aria-label="Currency">
          {CURRENCIES.map((c) => (
            <li key={c.code}>
              <button
                type="button"
                role="option"
                aria-selected={c.code === code}
                className={c.code === code ? "active" : ""}
                onClick={() => {
                  setCurrency(c.code);
                  setOpen(false);
                }}
              >
                <b>{c.symbol}</b>
                <span>
                  {c.code}
                  <small>{c.label}</small>
                </span>
              </button>
            </li>
          ))}
          <li className="currency-note">
            Prices are shown in your chosen currency. Orders are recorded in AED.
          </li>
        </ul>
      )}
    </div>
  );
}

/** Small "≈ AED 100.00" caption used next to converted totals. */
export function PriceNote({ aed }: { aed: number }) {
  const { code } = useCurrency();
  if (code === "AED") return null;
  return (
    <small className="price-note">
      charged as {formatMoney(aed, "AED")}
    </small>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <span />
      {children}
    </div>
  );
}
export function Botanical({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`botanical ${className}`}
      viewBox="0 0 180 220"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1.15" strokeLinecap="round">
        <path d="M15 215C47 164 80 106 135 11M43 170Q28 132 21 95M62 140Q93 137 132 96M81 108Q62 83 65 43M103 72Q133 70 153 42" />
        <path d="M42 169Q5 151 20 96Q51 130 42 169ZM45 164Q47 117 66 99Q73 144 45 164ZM63 139Q76 99 129 95Q111 132 63 139ZM77 116Q39 94 65 43Q84 82 77 116ZM89 96Q105 53 149 53Q129 87 89 96ZM104 72Q80 49 98 16Q114 48 104 72ZM116 48Q118 13 144 3Q143 34 116 48ZM125 54Q144 28 172 29Q156 56 125 54ZM24 197Q4 183 7 154Q28 172 24 197ZM30 187Q48 155 76 156Q62 183 30 187Z" />
      </g>
    </svg>
  );
}
export function FreshSeal() {
  return (
    <svg
      className="fresh-seal"
      viewBox="0 0 110 110"
      aria-label="Freshly selected produce"
    >
      <defs>
        <path id="seal-top" d="M16 59a39 39 0 1 1 78 0" />
        <path id="seal-bottom" d="M13 59a43 43 0 0 0 84 0" />
      </defs>
      <circle cx="55" cy="55" r="52" fill="#f7f5ec" />
      <circle
        cx="55"
        cy="55"
        r="48"
        fill="none"
        stroke="#9e873d"
        strokeWidth=".9"
      />
      <circle
        cx="55"
        cy="55"
        r="31"
        fill="none"
        stroke="#9e873d"
        strokeWidth=".7"
      />
      <g
        fill="#75662e"
        fontFamily="Inter, sans-serif"
        fontSize="8"
        letterSpacing="2"
      >
        <text>
          <textPath href="#seal-top" startOffset="50%" textAnchor="middle">
            FRESHLY SELECTED
          </textPath>
        </text>
        <text>
          <textPath href="#seal-bottom" startOffset="50%" textAnchor="middle">
            FINE PRODUCE
          </textPath>
        </text>
      </g>
      <g fill="none" stroke="#8f7e38" strokeWidth="2">
        <path d="M42 68Q47 55 66 40M45 59Q35 40 64 38Q66 59 45 59ZM49 58Q61 45 72 49Q66 65 49 58Z" />
      </g>
      <g fill="#9e873d">
        <circle cx="16" cy="58" r="1.5" />
        <circle cx="94" cy="58" r="1.5" />
      </g>
    </svg>
  );
}
export function Quantity({
  value,
  onChange,
  max = 99,
  disabled = false,
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
  disabled?: boolean;
}) {
  return (
    <div className="quantity">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={15} />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div className="loading">
      <LoaderCircle className="spin" size={22} />
      <span>{label}</span>
    </div>
  );
}
export function Empty({
  title,
  children,
  link = "/shop",
  action = "Explore the market",
}: {
  title: string;
  children: ReactNode;
  link?: string;
  action?: string;
}) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <ShoppingBasket size={32} strokeWidth={1.3} />
      </span>
      <h2>{title}</h2>
      <p>{children}</p>
      <Link className="btn" to={link}>
        {action}
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
export function Breadcrumb({
  items,
}: {
  items: { name: string; to?: string }[];
}) {
  return (
    <div className="breadcrumbs">
      <Link to="/">Home</Link>
      {items.map((i, n) => (
        <span key={n}>
          <ChevronRight size={12} />
          {i.to ? <Link to={i.to}>{i.name}</Link> : i.name}
        </span>
      ))}
    </div>
  );
}
export function Overlay({
  children,
  onClose,
  kind = "dialog",
  title,
}: {
  children: ReactNode;
  onClose: () => void;
  kind?: string;
  title: string;
}) {
  const panel = useRef<HTMLDivElement>(null),
    close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      (
        panel.current?.querySelector(
          '[autofocus],input:not([type="hidden"]),button,a[href]',
        ) as HTMLElement
      )?.focus();
    }, 80);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
      if (e.key === "Tab") {
        const els = Array.from(
          panel.current?.querySelectorAll<HTMLElement>(
            'button:not([disabled]),a[href],input,select,textarea,[tabindex="0"]',
          ) || [],
        ).filter((el) => el.offsetParent !== null);
        const first = els[0],
          last = els.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, []);
  return (
    <div className={`overlay ${kind}`}>
      <div className="scrim" onClick={onClose} />
      <div
        className="overlay-panel"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={panel}
      >
        <button
          className="icon-btn close-overlay"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X size={21} />
        </button>
        {children}
      </div>
    </div>
  );
}
export function LeafLabel({ children }: { children: ReactNode }) {
  return (
    <span className="leaf-label">
      <Leaf size={14} />
      {children}
    </span>
  );
}
