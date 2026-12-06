import supabase, {
  databaseConfigured,
  databaseError,
} from "./db-client.js";
import {
  cors,
  result,
  cartHash,
  hash,
  fail,
  required,
  text,
  validEmail,
  phone,
  getUser,
  admin,
  orderStatuses,
  handleError,
} from "../lib/store-server.js";
export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (!databaseConfigured)
    return res.status(503).json({ error: databaseError });
  try {
    if (req.method === "GET") {
      if (req.query.receipt) {
        const receipt = text(req.query.receipt, 80);
        if (!/^[a-f0-9]{40}$/.test(receipt)) fail("Order not found.", 404);
        const item = result(
          await supabase
            .from("dr_orders")
            .select("*")
            .eq("id", receipt)
            .maybeSingle(),
        );
        if (!item) fail("Order not found.", 404);
        return res.status(200).json(item);
      }
      const user = await getUser(req);
      return res
        .status(200)
        .json(
          result(
            await supabase
              .from("dr_orders")
              .select("id,order_number,created_at,total,status,items")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false }),
          ),
        );
    }
    if (req.method === "PUT") {
      await admin(req);
      const { id, status } = req.body || {};
      if (!orderStatuses.includes(status)) fail("Invalid order status.");
      const data = result(
        await supabase
          .from("dr_orders")
          .update({ status })
          .eq("id", text(id, 80))
          .select()
          .single(),
      );
      return res.status(200).json(data);
    }
    if (req.method !== "POST")
      return res.status(405).json({ error: "Method not allowed" });
    const b = req.body || {};
    if (req.query.mode === "track") {
      const ref = required(b.order_number, "Order number", 32).toUpperCase();
      const p = phone(b.phone);
      if (p.length < 7) fail("Enter the phone number used at checkout.");
      const item = result(
        await supabase
          .from("dr_orders")
          .select(
            "order_number,created_at,phone,items,total,status,city,payment",
          )
          .eq("order_number", ref)
          .maybeSingle(),
      );
      if (!item || phone(item.phone) !== p)
        fail(
          "No order matches those details. Check the order number and phone number.",
          404,
        );
      delete item.phone;
      return res.status(200).json(item);
    }
    const key = cartHash(b.cartKey);
    if (!/^[a-f0-9-]{36}$/.test(b.requestId || ""))
      fail("Please refresh checkout and try again.");
    const id = hash(`${key}:${b.requestId}`).slice(0, 40);
    const previous = result(
      await supabase.from("dr_orders").select("*").eq("id", id).maybeSingle(),
    );
    if (previous) return res.status(200).json(previous);
    const name = required(b.name, "Full name", 100),
      tel = required(b.phone, "Phone number", 30),
      address = required(b.address, "Delivery address", 500),
      city = required(b.city, "City", 100),
      email = text(b.email, 254).toLowerCase();
    if (name.length < 2 || address.length < 8)
      fail("Please enter your full name and a complete delivery address.");
    if (phone(tel).length < 7 || phone(tel).length > 15)
      fail("Please enter a valid phone number.");
    if (email && !validEmail(email))
      fail("Please enter a valid email address.");
    const user = await getUser(req, true);
    const settings = result(
      await supabase
        .from("dr_store")
        .select("config")
        .eq("id", "main")
        .single(),
    ).config;
    if (
      !(
        (b.payment === "Cash on delivery" && settings.cod) ||
        (b.payment === "Bank transfer" &&
          settings.bank_enabled &&
          settings.bank_details)
      )
    )
      fail("Please choose an available payment method.");
    const cart = result(
      await supabase
        .from("dr_carts")
        .select("items")
        .eq("id", key)
        .maybeSingle(),
    );
    if (!cart || !Object.keys(cart.items).length) fail("Your basket is empty.");
    const products = result(
      await supabase
        .from("dr_products")
        .select("*")
        .in("id", Object.keys(cart.items)),
    );
    if (products.length !== Object.keys(cart.items).length)
      fail("A product is no longer available. Please update your basket.", 409);
    const lines = products.map((p) => {
      const quantity = Number(cart.items[p.id]);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > p.stock)
        fail(`Please update the quantity of ${p.name}.`, 409);
      return {
        id: p.id,
        name: p.name,
        price: Number(p.price),
        unit: p.unit,
        quantity,
        image: p.image,
      };
    });
    const subtotal =
      Math.round(lines.reduce((s, p) => s + p.price * p.quantity, 0) * 100) /
      100;
    const delivery_fee =
      subtotal >= Number(settings.free_delivery_min)
        ? 0
        : Number(settings.delivery_fee);
    const total = Math.round((subtotal + delivery_fee) * 100) / 100;
    const reserved = [];
    try {
      for (const p of products) {
        const quantity = cart.items[p.id];
        const changed = result(
          await supabase
            .from("dr_products")
            .update({ stock: p.stock - quantity })
            .eq("id", p.id)
            .eq("stock", p.stock)
            .select("id"),
        );
        if (!changed.length)
          fail(
            "Stock just changed. Please review your basket and try again.",
            409,
          );
        reserved.push({ id: p.id, quantity });
      }
      const item = result(
        await supabase
          .from("dr_orders")
          .insert({
            id,
            order_number: `DR-${id.slice(0, 10).toUpperCase()}`,
            user_id: user?.id || null,
            name,
            phone: tel,
            email,
            address,
            city,
            instructions: text(b.instructions, 500),
            payment: b.payment,
            items: lines,
            subtotal,
            delivery_fee,
            total,
            status: "Pending",
            created_at: new Date().toISOString(),
          })
          .select()
          .single(),
      );
      const cleared = await supabase
        .from("dr_carts")
        .update({ items: {} })
        .eq("id", key)
        .select("id");
      if (cleared.error) console.error("Basket clear:", cleared.error.message);
      return res.status(201).json(item);
    } catch (e) {
      for (const r of reserved) {
        for (let i = 0; i < 3; i++) {
          const current = result(
            await supabase
              .from("dr_products")
              .select("stock")
              .eq("id", r.id)
              .single(),
          );
          const restored = await supabase
            .from("dr_products")
            .update({ stock: current.stock + r.quantity })
            .eq("id", r.id)
            .eq("stock", current.stock)
            .select("id");
          if (restored.data?.length) break;
        }
      }
      throw e;
    }
  } catch (e) {
    return handleError(res, e);
  }
}
