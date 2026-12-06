import supabase, {
  databaseConfigured,
  databaseError,
} from "./db-client.js";
import {
  cors,
  result,
  required,
  text,
  validEmail,
  phone,
  fail,
  num,
  handleError,
} from "../lib/store-server.js";
export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (!databaseConfigured)
    return res.status(503).json({ error: databaseError });
  try {
    if (req.method !== "POST") fail("Method not allowed", 405);
    const b = req.body || {};
    if (b.kind === "review") {
      const ref = required(b.order_number, "Order number", 32).toUpperCase();
      const order = result(
        await supabase
          .from("dr_orders")
          .select("id,name,phone,status,items")
          .eq("order_number", ref)
          .maybeSingle(),
      );
      if (!order || phone(order.phone) !== phone(b.phone))
        fail("We could not verify these order details.");
      if (order.status !== "Delivered")
        fail("You can review your produce once your order has been delivered.");
      const rating = num(b.rating, 1, 5),
        product_id = num(b.product_id, 1);
      if (
        !Number.isInteger(rating) ||
        !order.items.some((p) => p.id === product_id)
      )
        fail("Select a product from your delivered order.");
      const old = result(
        await supabase
          .from("dr_reviews")
          .select("id")
          .eq("order_id", order.id)
          .eq("product_id", product_id)
          .limit(1),
      );
      if (old.length) fail("You have already reviewed this product.");
      result(
        await supabase
          .from("dr_reviews")
          .insert({
            order_id: order.id,
            product_id,
            name: order.name.split(" ")[0],
            rating,
            body: required(b.body, "Review", 1500),
            approved: false,
            created_at: new Date().toISOString(),
          })
          .select("id"),
      );
      return res
        .status(201)
        .json({
          message:
            "Thank you. Your verified review has been sent for moderation.",
        });
    }
    const email = required(b.email, "Email", 254).toLowerCase();
    if (!validEmail(email)) fail("Please enter a valid email address.");
    if (!["newsletter", "contact"].includes(b.kind)) fail("Invalid request.");
    if (b.kind === "newsletter") {
      const existing = result(
        await supabase
          .from("dr_messages")
          .select("id")
          .eq("kind", "newsletter")
          .eq("email", email)
          .limit(1),
      );
      if (existing.length)
        return res
          .status(200)
          .json({ message: "You’re on the list. Thank you for subscribing!" });
    }
    const row = {
      kind: b.kind,
      email,
      name: b.kind === "contact" ? required(b.name, "Name", 100) : "",
      body: b.kind === "contact" ? required(b.body, "Message", 2500) : "",
      created_at: new Date().toISOString(),
    };
    result(await supabase.from("dr_messages").insert(row).select("id"));
    return res
      .status(201)
      .json({
        message:
          b.kind === "newsletter"
            ? "You’re on the list. Thank you for subscribing!"
            : "Your message is with our customer care team. Thank you for getting in touch.",
      });
  } catch (e) {
    return handleError(res, e);
  }
}
