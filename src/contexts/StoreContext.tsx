import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import {
  api,
  getError,
  type Product,
  type Category,
  type Settings,
  type Review,
} from "../lib/types";
import supabase, { supabaseConfigured } from "../lib/supabase";
import { applyBranding } from "../lib/theme";
import { useCurrency } from "../lib/currency";
type Catalog = {
  bestSellerIds: number[];
  products: Product[];
  categories: Category[];
  settings: Settings;
  reviews: Review[];
};
type Overlay = "cart" | "menu" | "search" | null;
type State = {
  bestSellerIds: number[];
  products: Product[];
  categories: Category[];
  settings: Settings | null;
  reviews: Review[];
  loading: boolean;
  error: string;
  /** Display currency — changes re-render every price on the page. */
  currencyCode: string;
  refresh: () => Promise<void>;
  cart: Record<string, number>;
  cartKey: string;
  count: number;
  subtotal: number;
  cartBusy: boolean;
  changeCart: (id: number, n: number, method?: string) => Promise<boolean>;
  refreshCart: () => Promise<void>;
  overlay: Overlay;
  setOverlay: (v: Overlay) => void;
  quick: Product | null;
  setQuick: (p: Product | null) => void;
  toast: string;
  notify: (s: string) => void;
  cartPulse: number;
};
const Store = createContext<State | null>(null);
function sessionKey() {
  let k = localStorage.getItem("dijla-basket");
  if (!k) {
    k = crypto.randomUUID();
    localStorage.setItem("dijla-basket", k);
  }
  return k;
}
export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Catalog | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [cart, setCart] = useState<Record<string, number>>({}),
    [cartKey] = useState(sessionKey),
    [cartBusy, setBusy] = useState(false),
    [overlay, setOverlay] = useState<Overlay>(null),
    [quick, setQuick] = useState<Product | null>(null),
    [toast, setToast] = useState(""),
    [cartPulse, setPulse] = useState(0);
  // Subscribing here means every price formatted with money() re-renders when
  // the visitor switches currency in the header.
  const { code: currencyCode } = useCurrency();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    lock = useRef(false);
  const notify = useCallback((s: string) => {
    setToast(s);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 4500);
  }, []);
  // Paint the saved theme + branding as soon as settings arrive.
  useEffect(() => {
    applyBranding(data?.settings);
  }, [data?.settings]);
  const refresh = useCallback(async () => {
    try {
      setData(await api<Catalog>("/api/catalog"));
      setError("");
    } catch (e) {
      setError(getError(e));
    } finally {
      setLoading(false);
    }
  }, []);
  const refreshCart = useCallback(async () => {
    try {
      setCart(
        await api<Record<string, number>>(
          "/api/cart",
          "GET",
          undefined,
          cartKey,
        ),
      );
    } catch (e) {
      notify(getError(e));
    }
  }, [cartKey, notify]);
  useEffect(() => {
    void refresh();
    void refreshCart();
    const onFocus = () => {
      void refresh();
      void refreshCart();
    };
    window.addEventListener("focus", onFocus);
    let debounce: ReturnType<typeof setTimeout>;
    const sync = () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        if (!document.hidden) void refresh();
      }, 200);
    };
    if (!supabaseConfigured)
      return () => window.removeEventListener("focus", onFocus);
    const stream = supabase
      .channel("dijla-catalogue-updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "dr_products" },
        sync,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "dr_categories" },
        sync,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "dr_store" },
        sync,
      )
      .subscribe();
    const refreshInterval = setInterval(sync, 60000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearTimeout(debounce);
      clearInterval(refreshInterval);
      void supabase.removeChannel(stream);
    };
  }, [refresh, refreshCart]);
  const changeCart = async (id: number, n: number, method = "POST") => {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    try {
      await api("/api/cart", method, { id, quantity: n }, cartKey);
      await refreshCart();
      if (method === "POST") {
        setPulse((v) => v + 1);
        notify(
          `${data?.products.find((p) => p.id === id)?.name || "Item"} added to your cart`,
        );
      }
      return true;
    } catch (e) {
      notify(getError(e));
      await refresh();
      return false;
    } finally {
      setBusy(false);
      lock.current = false;
    }
  };
  const products = data?.products || [],
    count = products.reduce((s, p) => s + (cart[p.id] || 0), 0),
    subtotal = products.reduce((s, p) => s + p.price * (cart[p.id] || 0), 0);
  return (
    <Store.Provider
      value={{
        currencyCode,
        products,
        bestSellerIds: data?.bestSellerIds || [],
        categories: data?.categories || [],
        reviews: data?.reviews || [],
        settings: data?.settings || null,
        loading,
        error,
        refresh,
        cart,
        cartKey,
        count,
        subtotal,
        cartBusy,
        changeCart,
        refreshCart,
        overlay,
        setOverlay,
        quick,
        setQuick,
        toast,
        notify,
        cartPulse,
      }}
    >
      {children}
    </Store.Provider>
  );
}
export const useStore = () => {
  const ctx = useContext(Store);
  if (!ctx) throw new Error("Store unavailable");
  return ctx;
};
