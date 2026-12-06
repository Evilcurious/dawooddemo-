export type Product = {
  id: number;
  name: string;
  slug: string;
  category_id: number;
  price: number;
  original_price: number | null;
  unit: string;
  stock: number;
  image: string;
  description: string;
  featured: boolean;
};
export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  tone: string;
};
export type Review = {
  id: number;
  name: string;
  rating: number;
  body: string;
  product_id: number;
  approved?: boolean;
  created_at: string;
};
export type Settings = {
  hero_image?: string;
  promo_image?: string;
  announcement: string;
  hero_eyebrow: string;
  hero_description: string;
  promo_title: string;
  promo_description: string;
  delivery_fee: number;
  free_delivery_min: number;
  cod: boolean;
  bank_enabled: boolean;
  bank_details: string;
  contact_email: string;
  contact_phone: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  delivery_note: string;
  // Branding
  brand_name?: string;
  brand_tagline?: string;
  logo_image?: string;
  theme?: string;
  // Custom theme colours (used when theme === "custom")
  theme_primary?: string;
  theme_accent?: string;
  theme_background?: string;
  glass?: boolean;
};
export type OrderLine = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  unit: string;
  image: string;
};
export type Order = {
  id: string;
  order_number: string;
  created_at: string;
  status: string;
  items: OrderLine[];
  subtotal: number;
  total: number;
  delivery_fee: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  instructions: string;
  payment: string;
};
export type Message = {
  id: number;
  kind: string;
  name: string;
  email: string;
  body: string;
  created_at: string;
};
// Prices are stored in AED. `money()` renders them in the visitor's chosen
// currency (re-exported from the currency module so every call site updates).
export { money } from "./currency";
export const dateLabel = (v: string) =>
  new Date(v).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const getError = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong. Please try again.";
export async function api<T>(
  url: string,
  method = "GET",
  body?: unknown,
  token?: string,
): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error(
      "The market is taking a moment to connect. Please try again.",
    );
  }
  if (!res.ok)
    throw new Error(data.error || "We could not complete your request.");
  return data as T;
}
