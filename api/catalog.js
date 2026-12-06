import supabase, {
  databaseConfigured,
  databaseError,
} from "./db-client.js";
import { cors, result, handleError } from "../lib/store-server.js";
export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (!databaseConfigured)
    return res.status(503).json({ error: databaseError });
  if (req.method !== "GET")
    return res.status(405).json({ error: "Method not allowed" });
  try {
    const [products, categories, store, reviews, fulfilled] = await Promise.all(
      [
        supabase.from("dr_products").select("*").order("id"),
        supabase.from("dr_categories").select("*").order("id"),
        supabase.from("dr_store").select("config").eq("id", "main").single(),
        supabase
          .from("dr_reviews")
          .select("id,name,rating,body,product_id,created_at")
          .eq("approved", true)
          .order("created_at", { ascending: false })
          .limit(24),
        supabase
          .from("dr_orders")
          .select("items")
          .eq("status", "Delivered")
          .order("created_at", { ascending: false })
          .limit(500),
      ],
    );
    // Popularity is based only on fulfilled purchases, never seeded ratings.
    const quantities = new Map();
    for (const order of result(fulfilled)) {
      for (const item of order.items) {
        quantities.set(item.id, (quantities.get(item.id) || 0) + item.quantity);
      }
    }
    const bestSellerIds = [...quantities.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id)
      .slice(0, 4);
    return res.status(200).json({
      products: result(products),
      categories: result(categories),
      settings: result(store).config,
      reviews: result(reviews),
      bestSellerIds,
    });
  } catch (e) {
    return handleError(res, e);
  }
}
