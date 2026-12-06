import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Leaf,
  Sprout,
  Truck,
  PackageCheck,
  ShieldCheck,
  Star,
  Flower2,
} from "lucide-react";
import { useStore } from "../contexts/StoreContext";
import { Botanical, Eyebrow, FreshSeal } from "../components/UI";
import { ProductGrid, ProductSkeleton } from "../components/Product";
import { Newsletter } from "../components/Layout";
export default function Home() {
  const { products, categories, settings, reviews, bestSellerIds, loading } =
    useStore();
  const picks = products.filter((p) => p.featured).slice(0, 4);
  const bestSellers = bestSellerIds.flatMap((id) =>
    products.filter((p) => p.id === id),
  );
  return (
    <main>
      <section className="hero">
        <div className="hero-art">
          <img
            src={settings?.hero_image || "/images/hero.webp"}
            srcSet={
              !settings?.hero_image ||
              settings.hero_image === "/images/hero.webp"
                ? "/images/hero-small.webp 720w, /images/hero.webp 1510w"
                : undefined
            }
            sizes="(max-width: 760px) 100vw, 58vw"
            fetchPriority="high"
            alt="A wooden market crate filled with fresh fruit, leafy greens and garden vegetables"
          />
        </div>
        <Botanical className="hero-botanical top" />
        <Botanical className="hero-botanical bottom" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="hero-kicker">
              <Sprout size={17} strokeWidth={1.6} />
              <span>
                {settings?.hero_eyebrow || "NATURE’S FINEST, DELIVERED"}
              </span>
            </div>
            <h1>
              Freshness
              <br />
              You Can <em>Taste.</em>
            </h1>
            <p>
              {settings?.hero_description ||
                "Discover nature’s finest fruits and vegetables, carefully selected and delivered fresh to your doorstep."}
            </p>
            <div className="hero-actions">
              <Link className="btn" to="/shop">
                Shop Now
                <ArrowRight size={17} />
              </Link>
              <a className="btn btn-outline" href="#fresh-picks">
                <Leaf size={16} />
                Explore Fresh Picks
              </a>
            </div>
            <div className="hero-notes">
              <span>
                <Sprout size={16} />
                Freshly selected
              </span>
              <i />
              <span>
                <Truck size={17} />
                Doorstep delivery
              </span>
            </div>
          </div>
          <FreshSeal />
        </div>
      </section>
      <section className="container category-section">
        <div className="section-heading">
          <div>
            <Eyebrow>The fresh collections</Eyebrow>
            <h2>Shop by Category</h2>
          </div>
          <Link to="/shop" className="text-link">
            View all products
            <ArrowRight size={16} />
          </Link>
        </div>
        <div className="category-grid">
          {loading && !categories.length
            ? Array.from({ length: 2 }, (_, i) => (
                <div key={i} className="category-card skeleton" />
              ))
            : categories.slice(0, 2).map((c, i) => (
                <Link
                  className={`category-card ${c.tone} ${c.slug}`}
                  key={c.id}
                  to={`/${c.slug}`}
                >
                  <div className="category-image">
                    <img
                      src={c.image}
                      alt={`${c.name} collection`}
                      width={900}
                      height={i === 0 ? 900 : 506}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="category-copy">
                    <span className="category-index">
                      <span />
                      COLLECTION 0{i + 1}
                    </span>
                    <h3>{c.name}</h3>
                    <p>{c.description}</p>
                    <span className="category-cta">
                      Explore Now
                      <ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
              ))}
        </div>
      </section>
      <section className="picks-section" id="fresh-picks">
        <div className="container">
          <div className="section-heading">
            <div>
              <Eyebrow>Handpicked for your basket</Eyebrow>
              <h2>Our Fresh Picks</h2>
            </div>
            <Link className="text-link" to="/shop">
              Shop the collection
              <ArrowRight size={16} />
            </Link>
          </div>
          {loading ? (
            <ProductSkeleton />
          ) : (
            <ProductGrid items={picks.length ? picks : products.slice(0, 4)} />
          )}
        </div>
      </section>
      {bestSellers.length > 0 && (
        <section className="container section">
          <div className="section-heading">
            <div>
              <Eyebrow>Customer favourites</Eyebrow>
              <h2>Best Sellers</h2>
            </div>
            <Link className="text-link" to="/shop">
              Explore the market
              <ArrowRight size={16} />
            </Link>
          </div>
          <ProductGrid items={bestSellers} />
        </section>
      )}
      <section className="container promise-section">
        <div className="center-head">
          <Eyebrow>The Dijla Ravi difference</Eyebrow>
          <h2>Freshness, with care.</h2>
        </div>
        <div className="promise-grid">
          {[
            [
              Sprout,
              "Fresh selection",
              "Produce chosen with flavour and freshness in mind.",
            ],
            [
              ShieldCheck,
              "Quality you can trust",
              "Clear product details and straightforward pricing.",
            ],
            [
              PackageCheck,
              "Carefully packed",
              "Thoughtful packing for your delicate produce.",
            ],
            [
              Truck,
              "Doorstep delivery",
              "Your market favourites, delivered to your home.",
            ],
          ].map(([Icon, title, body]) => {
            const Symbol = Icon as typeof Leaf;
            return (
              <article key={String(title)}>
                <Symbol strokeWidth={1.3} size={29} />
                <h3>{String(title)}</h3>
                <p>{String(body)}</p>
              </article>
            );
          })}
        </div>
      </section>
      <section className="container">
        <div className="promo">
          <Botanical />
          <div>
            <Eyebrow>Everyday goodness</Eyebrow>
            <h2>{settings?.promo_title || "Good Food. Better Living."}</h2>
            <p>
              {settings?.promo_description ||
                "Bring home the goodness of fresh produce."}
            </p>
            <Link className="btn btn-cream" to="/shop">
              Shop Fresh
              <ArrowUpRight size={16} />
            </Link>
          </div>
          <img
            loading="lazy"
            src={settings?.promo_image || "/images/vegetables.webp"}
            alt="A fresh selection of garden vegetables"
          />
        </div>
      </section>
      {products.filter((p) => p.original_price && p.original_price > p.price)
        .length > 0 && (
        <section className="container section">
          <div className="section-heading">
            <div>
              <Eyebrow>A little extra value</Eyebrow>
              <h2>Market Offers</h2>
            </div>
            <Link className="text-link" to="/shop?offer=1">
              All offers
              <ArrowRight size={16} />
            </Link>
          </div>
          <ProductGrid
            items={products
              .filter((p) => p.original_price && p.original_price > p.price)
              .slice(0, 4)}
          />
        </section>
      )}
      <section className="container review-section">
        <Eyebrow>From your table</Eyebrow>
        <h2>Customer Notes</h2>
        {reviews.length ? (
          <div className="review-grid">
            {reviews.slice(0, 3).map((r) => (
              <article className="panel" key={r.id}>
                <div className="gold-stars">
                  {Array.from({ length: r.rating }, (_, i) => (
                    <Star size={14} key={i} fill="currentColor" />
                  ))}
                </div>
                <p>“{r.body}”</p>
                <b>{r.name}</b>
                <small>Verified purchase</small>
              </article>
            ))}
          </div>
        ) : (
          <div className="review-note">
            <Flower2 size={26} strokeWidth={1.3} />
            <div>
              <b>Real orders. Honest reviews.</b>
              <p>
                We only publish notes from verified customers. Received your
                order? Share your experience.
              </p>
            </div>
            <Link className="text-link" to="/tracking">
              Review an order
              <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>
      <Newsletter />
    </main>
  );
}
