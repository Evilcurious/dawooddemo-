import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X, ArrowRight } from "lucide-react";
import { useStore } from "../contexts/StoreContext";
import { Breadcrumb, Eyebrow, Botanical, Empty } from "../components/UI";
import { ProductGrid, ProductSkeleton } from "../components/Product";
export default function Shop() {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const { products, categories, loading } = useStore();
  const [filters, setFilters] = useState(false);
  const selected = category || params.get("category") || "",
    q = params.get("q") || "",
    sort = params.get("sort") || "featured",
    offer = params.get("offer") === "1",
    stock = params.get("inStock") === "1";
  // Accept common plural/singular variants (/fruits, /vegetable) so old links
  // always resolve to the real category slug instead of a 404 page.
  const cat = categories.find(
    (c) =>
      c.slug === selected ||
      c.slug === selected.replace(/s$/, "") ||
      `${c.slug}s` === selected,
  );
  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };
  const items = useMemo(
    () =>
      products
        .filter(
          (p) =>
            (!selected || p.category_id === cat?.id) &&
            p.name.toLowerCase().includes(q.toLowerCase()) &&
            (!offer || (p.original_price && p.original_price > p.price)) &&
            (!stock || p.stock > 0),
        )
        .sort((a, b) =>
          sort === "low"
            ? a.price - b.price
            : sort === "high"
              ? b.price - a.price
              : sort === "name"
                ? a.name.localeCompare(b.name)
                : Number(b.featured) - Number(a.featured),
        ),
    [products, selected, cat, q, sort, offer, stock],
  );
  if (category && !loading && !cat)
    return (
      <Empty title="Page not found">
        Let’s find your way back to the fresh market.
      </Empty>
    );
  return (
    <main className="shop-page">
      <section className={`collection-head ${cat?.tone || ""}`}>
        <Botanical />
        <div className="container">
          <Breadcrumb items={[{ name: cat?.name || "Shop all" }]} />
          <Eyebrow>
            {cat ? "The fresh collections" : "Welcome to the market"}
          </Eyebrow>
          <h1>{cat?.name || (offer ? "Market Offers" : "Shop All Produce")}</h1>
          <p>
            {cat?.description ||
              "From orchard favourites to garden essentials. Find your fresh."}
          </p>
        </div>
        {cat && <img className="collection-art" src={cat.image} alt="" />}
      </section>
      <div className="container shop-body">
        <div className="shop-controls">
          <div className="filter-pills">
            <Link className={!selected ? "selected" : ""} to="/shop">
              All produce
            </Link>
            {categories.map((c) => (
              <Link
                className={selected === c.slug ? "selected" : ""}
                key={c.id}
                to={`/${c.slug}`}
              >
                {c.name.replace("Fresh ", "")}
              </Link>
            ))}
          </div>
          <label className="inline-search">
            <Search size={16} />
            <input
              aria-label="Search products by name"
              placeholder="Search produce…"
              value={q}
              onChange={(e) => set("q", e.target.value)}
            />
            {q && (
              <button onClick={() => set("q", "")} aria-label="Clear search">
                <X size={14} />
              </button>
            )}
          </label>
        </div>
        <div className="results-tools">
          <span>
            {loading
              ? "Loading produce…"
              : `${items.length} ${items.length === 1 ? "product" : "products"}`}
            {q && ` for “${q}”`}
          </span>
          <div>
            <button
              className={`filter-toggle ${filters ? "on" : ""}`}
              onClick={() => setFilters(!filters)}
              aria-expanded={filters}
            >
              <SlidersHorizontal size={15} />
              Filters{(offer || stock) && <i />}
            </button>
            <label>
              Sort by:{" "}
              <select
                value={sort}
                onChange={(e) => set("sort", e.target.value)}
                aria-label="Sort products"
              >
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </label>
          </div>
        </div>
        {filters && (
          <div className="filter-panel">
            <label>
              <input
                type="checkbox"
                checked={offer}
                onChange={(e) => set("offer", e.target.checked ? "1" : "")}
              />
              Special offers only
            </label>
            <label>
              <input
                type="checkbox"
                checked={stock}
                onChange={(e) => set("inStock", e.target.checked ? "1" : "")}
              />
              In stock only
            </label>
            <button className="text-link" onClick={() => setParams({})}>
              Reset filters
            </button>
          </div>
        )}
        {loading ? (
          <ProductSkeleton />
        ) : items.length ? (
          <ProductGrid items={items} />
        ) : (
          <div className="empty">
            <Search size={32} />
            <h2>No matches this time</h2>
            <p>Try a shorter search or clear your filters.</p>
            <Link className="btn" to="/shop">
              View all produce
              <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
