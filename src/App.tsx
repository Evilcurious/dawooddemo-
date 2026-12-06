import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { StoreProvider, useStore } from "./contexts/StoreContext";
import { Header, Footer, Overlays, MobileCartBar } from "./components/Layout";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import { ProductPage } from "./components/Product";
import { CartPage, Checkout, Confirmation } from "./pages/Cart";
import { About, Contact, FAQs, Policy, Tracking } from "./pages/Info";
import { Account, Login } from "./pages/Account";
import { handleGoogleRedirect } from "./lib/googleAuth";
import { Empty, Spinner } from "./components/UI";
const Admin = lazy(() => import("./pages/Admin"));
void handleGoogleRedirect();
function Storefront() {
  const { pathname } = useLocation();
  const { error, refresh, setOverlay, setQuick, products, settings } =
    useStore();
  const storeName =
    settings?.brand_name?.trim() || "Dijla Ravi Foodstuff Trading LLC";
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setOverlay(null);
    setQuick(null);
  }, [pathname, setOverlay, setQuick]);
  useEffect(() => {
    const slug = pathname.split("/").filter(Boolean);
    const title =
      pathname === "/"
        ? "Fresh Fruits & Vegetables"
        : slug[0] === "product"
          ? products.find((p) => p.slug === slug[1])?.name || "Fresh produce"
          : slug[0] === "order"
            ? "Order confirmation"
            : (slug[0] || "Home")
                .replace(/-/g, " ")
                .replace(/^\w/, (v) => v.toUpperCase());
    document.title = `${title} | ${storeName}`;
    const product =
      slug[0] === "product"
        ? products.find((p) => p.slug === slug[1])
        : undefined;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        product?.description ||
          `Discover the fresh market at ${storeName}. Browse fruits and vegetables, see clear pack sizes and prices, and order for doorstep delivery.`,
      );
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", document.title);
    document
      .querySelector('meta[property="og:image"]')
      ?.setAttribute(
        "content",
        new URL(product?.image || "/images/hero.webp", location.origin).href,
      );
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = [
      "admin",
      "login",
      "account",
      "order",
      "checkout",
      "cart",
      "tracking",
    ].includes(slug[0])
      ? "noindex, nofollow"
      : "index, follow";
  }, [pathname, products, storeName]);
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.animate(
              [
                { opacity: 0.65, transform: "translateY(6px)" },
                { opacity: 1, transform: "none" },
              ],
              { duration: 380, easing: "ease-out" },
            );
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.06 },
    );
    document
      .querySelectorAll(".page-transition main > section")
      .forEach((el) => {
        if (el.getBoundingClientRect().top > innerHeight) observer.observe(el);
      });
    return () => observer.disconnect();
  }, [pathname, products]);
  return (
    <>
      <Header />
      <div id="main-content" tabIndex={-1}>
        {error && (
          <div className="connection-error" role="alert">
            {error}
            <button onClick={() => void refresh()}>Reconnect</button>
          </div>
        )}
        <div className="page-transition" key={pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order/:id" element={<Confirmation />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faqs" element={<FAQs />} />
            <Route path="/privacy" element={<Policy kind="privacy" />} />
            <Route path="/terms" element={<Policy kind="terms" />} />
            <Route path="/returns" element={<Policy kind="returns" />} />
            <Route path="/tracking" element={<Tracking />} />
            <Route path="/login" element={<Login />} />
            <Route path="/account" element={<Account />} />
            <Route
              path="/admin"
              element={
                <Suspense
                  fallback={<Spinner label="Opening owner workspace" />}
                >
                  <Admin />
                </Suspense>
              }
            />
            <Route path="/:category" element={<Shop />} />
            <Route
              path="*"
              element={
                <Empty title="Page not found">
                  Find your way back to our fresh market.
                </Empty>
              }
            />
          </Routes>
        </div>
      </div>
      <Footer />
      <Overlays />
      <MobileCartBar />
    </>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StoreProvider>
          <Storefront />
        </StoreProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
