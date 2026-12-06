import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  ShoppingBasket,
  Plus,
  Leaf,
  Truck,
  Check,
  Star,
} from "lucide-react";
import { useStore } from "../contexts/StoreContext";
import { money, type Product } from "../lib/types";
import { Breadcrumb, Quantity, Overlay, Eyebrow, Spinner, Empty } from "./UI";
export function ProductCard({ p }: { p: Product }) {
  const { setQuick, changeCart, cartBusy, categories, reviews } = useStore();
  const r = reviews.filter((v) => v.product_id === p.id);
  const discount =
    p.original_price && p.original_price > p.price
      ? Math.round((1 - p.price / p.original_price) * 100)
      : 0;
  return (
    <article className="product-card">
      <div className="product-photo">
        <Link to={`/product/${p.slug}`} aria-label={`View ${p.name}`}>
          <img loading="lazy" src={p.image} alt={p.name} />
        </Link>
        {discount > 0 && <span className="discount">Save {discount}%</span>}
        <button
          className="quick-view"
          onClick={() => setQuick(p)}
          aria-label={`Quick view ${p.name}`}
        >
          <Eye size={16} />
          <span>Quick view</span>
        </button>
      </div>
      <div className="product-info">
        <div className="product-cat">
          {categories.find((c) => c.id === p.category_id)?.name}
          {r.length > 0 && (
            <span>
              <Star size={12} fill="currentColor" />
              {(r.reduce((s, v) => s + v.rating, 0) / r.length).toFixed(1)}
            </span>
          )}
        </div>
        <Link to={`/product/${p.slug}`}>
          <h3>{p.name}</h3>
        </Link>
        <div className="pack-size">{p.unit}</div>
        <div className="price-row">
          <div>
            <strong>{money(p.price)}</strong>
            {discount > 0 && <del>{money(p.original_price!)}</del>}
          </div>
          <button
            className="add-small"
            aria-label={`Add ${p.name} to cart`}
            disabled={cartBusy || p.stock <= 0}
            onClick={() => void changeCart(p.id, 1)}
          >
            <Plus size={17} />
            <span>{p.stock > 0 ? "Add" : "Sold out"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <div className="product-grid">
      {items.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  );
}
export function ProductSkeleton() {
  return (
    <div className="product-grid" aria-label="Loading products">
      {Array.from({ length: 4 }, (_, i) => (
        <div className="product-card" key={i}>
          <div className="skeleton product-photo" />
          <div className="skeleton skeleton-copy" />
        </div>
      ))}
    </div>
  );
}
function ProductContent({
  p,
  compact = false,
}: {
  p: Product;
  compact?: boolean;
}) {
  const [qty, setQty] = useState(1),
    [added, setAdded] = useState(false);
  const { categories, changeCart, cartBusy, setQuick, setOverlay } = useStore();
  return (
    <div className={`product-detail ${compact ? "compact" : ""}`}>
      <div className="detail-img">
        <img src={p.image} alt={p.name} />
      </div>
      <div className="detail-copy">
        <Eyebrow>
          {categories.find((c) => c.id === p.category_id)?.name ||
            "Our fresh market"}
        </Eyebrow>
        <h1>{p.name}</h1>
        <span className={`stock${p.stock ? "" : " out"}`}>
          <i />
          {p.stock > 0 ? "In stock" : "Currently sold out"}
        </span>
        <div className="detail-price">
          {money(p.price)}
          {p.original_price && p.original_price > p.price && (
            <del>{money(p.original_price)}</del>
          )}
        </div>
        <p>{p.description}</p>
        <div className="unit-line">
          <span>Pack size</span>
          <strong>
            {p.unit}
            <Check size={14} />
          </strong>
        </div>
        <div className="detail-actions">
          <Quantity value={qty} max={Math.min(99, p.stock)} onChange={setQty} />
          <button
            className="btn"
            disabled={cartBusy || !p.stock}
            onClick={async () => {
              if (await changeCart(p.id, qty)) setAdded(true);
            }}
          >
            {added ? <Check size={17} /> : <ShoppingBasket size={17} />}{" "}
            {p.stock ? (added ? "Added to cart" : "Add to Cart") : "Sold out"}
          </button>
        </div>
        {added && (
          <button
            className="text-link"
            onClick={() => {
              setQuick(null);
              setOverlay("cart");
            }}
          >
            View your cart <ArrowRight size={15} />
          </button>
        )}
        <div className="detail-perks">
          <span>
            <Leaf size={16} />
            Carefully selected
          </span>
          <span>
            <Truck size={17} />
            Doorstep delivery
          </span>
        </div>
        {compact && (
          <Link
            to={`/product/${p.slug}`}
            className="text-link"
            onClick={() => setQuick(null)}
          >
            View full product details <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </div>
  );
}
export function QuickView() {
  const { quick, setQuick } = useStore();
  return quick ? (
    <Overlay
      onClose={() => setQuick(null)}
      title={quick.name}
      kind="quick-dialog"
    >
      <ProductContent p={quick} compact key={quick.id} />
    </Overlay>
  ) : null;
}
export function ProductPage() {
  const { slug } = useParams();
  const { products, loading, reviews } = useStore();
  const p = products.find((v) => v.slug === slug);
  if (loading) return <Spinner label="Opening the market" />;
  if (!p)
    return (
      <Empty title="Product not found">
        This item may have left our collection.
      </Empty>
    );
  const related = products
      .filter((v) => v.id !== p.id && v.category_id === p.category_id)
      .slice(0, 4),
    r = reviews.filter((v) => v.product_id === p.id);
  return (
    <main className="container page">
      <Breadcrumb items={[{ name: "Shop", to: "/shop" }, { name: p.name }]} />
      <ProductContent p={p} key={p.id} />
      {r.length > 0 && (
        <section className="section">
          <Eyebrow>Verified customers</Eyebrow>
          <h2>Product reviews</h2>
          <div className="review-grid">
            {r.map((v) => (
              <article className="panel" key={v.id}>
                <span className="review-stars">{"★".repeat(v.rating)}</span>
                <p>{v.body}</p>
                <b>{v.name}</b>
              </article>
            ))}
          </div>
        </section>
      )}
      {related.length > 0 && (
        <section className="section">
          <Eyebrow>From the same collection</Eyebrow>
          <h2>You may also like</h2>
          <ProductGrid items={related} />
        </section>
      )}
    </main>
  );
}
