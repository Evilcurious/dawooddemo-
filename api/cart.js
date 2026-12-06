import supabase, {
  databaseConfigured,
  databaseError,
} from "./db-client.js";
import {
  cors,
  result,
  cartHash,
  bearer,
  fail,
  num,
  handleError,
} from "../lib/store-server.js";
export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (!databaseConfigured)
    return res.status(503).json({ error: databaseError });
  try {
    const id = cartHash(bearer(req));
    const current = result(
      await supabase
        .from("dr_carts")
        .select("items")
        .eq("id", id)
        .maybeSingle(),
    );
    const items = current?.items || {};
    if (req.method === "GET") {
      const keys = Object.keys(items);
      if (keys.length) {
        const available = result(
          await supabase.from("dr_products").select("id").in("id", keys),
        );
        const ids = new Set(available.map((p) => String(p.id)));
        if (ids.size !== keys.length) {
          for (const key of keys) if (!ids.has(key)) delete items[key];
          result(
            await supabase
              .from("dr_carts")
              .update({ items })
              .eq("id", id)
              .select("id"),
          );
        }
      }
      return res.status(200).json(items);
    }
    if (!["POST", "PUT", "DELETE"].includes(req.method))
      return res.status(405).json({ error: "Method not allowed" });
    const key = String(Math.floor(num(req.body?.id, 1)));
    if (req.method === "DELETE") {
      delete items[key];
    } else {
      const q = num(req.body?.quantity, 0, 99);
      if (!Number.isInteger(q)) fail("Choose a whole quantity.");
      const n = req.method === "POST" ? (items[key] || 0) + q : q;
      const p = result(
        await supabase
          .from("dr_products")
          .select("stock,name")
          .eq("id", key)
          .maybeSingle(),
      );
      if (!p) fail("This product is no longer available.", 404);
      if (n > p.stock)
        fail(`Only ${p.stock} packs of ${p.name} are available.`, 409);
      if (n > 99) fail("Please contact us for wholesale quantities.");
      if (n === 0) delete items[key];
      else items[key] = n;
    }
    result(
      await supabase
        .from("dr_carts")
        .upsert({ id, items, updated_at: new Date().toISOString() })
        .select("id"),
    );
    return res.status(200).json(items);
  } catch (e) {
    return handleError(res, e);
  }
}
