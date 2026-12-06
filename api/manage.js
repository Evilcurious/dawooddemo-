import supabase, {
  databaseConfigured,
  databaseError,
} from "./db-client.js";
import {
  cors,
  admin,
  result,
  fail,
  num,
  text,
  required,
  mediaUrl,
  validEmail,
  handleError,
} from "../lib/store-server.js";
export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (!databaseConfigured)
    return res.status(503).json({ error: databaseError });
  try {
    await admin(req);
    if (req.method === "GET") {
      const [orders, reviews, messages] = await Promise.all([
        supabase
          .from("dr_orders")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("dr_reviews")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("dr_messages")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);
      return res.status(200).json({
        orders: result(orders),
        reviews: result(reviews),
        messages: result(messages),
      });
    }
    const { resource, id, values = {} } = req.body || {};
    if (!["POST", "PUT", "DELETE"].includes(req.method))
      fail("Method not allowed", 405);
    if (resource === "settings" && req.method === "PUT") {
      const current = result(
        await supabase
          .from("dr_store")
          .select("config")
          .eq("id", "main")
          .single(),
      ).config;
      const config = { ...current };
      for (const key of ["hero_image", "promo_image", "logo_image"]) {
        if (!(key in values)) continue;
        const image = mediaUrl(values[key]);
        if (values[key] && !image)
          fail("Use an uploaded image URL or a local image from /images/.");
        config[key] = image || (key === "logo_image" ? "/images/logo.webp" : "");
      }
      // Branding -------------------------------------------------------
      const themes = [
        "heritage",
        "sage",
        "midnight",
        "terracotta",
        "ocean",
        "blush",
        "monochrome",
        "custom",
      ];
      if ("theme" in values) {
        if (!themes.includes(values.theme)) fail("Choose a listed theme.");
        config.theme = values.theme;
      }
      for (const key of [
        "theme_primary",
        "theme_accent",
        "theme_background",
      ]) {
        if (!(key in values)) continue;
        const colour = text(values[key], 7);
        if (colour && !/^#[0-9a-fA-F]{6}$/.test(colour))
          fail("Theme colours must be six-digit hex values, e.g. #163d2b.");
        config[key] = colour.toLowerCase();
      }
      if ("glass" in values) config.glass = !!values.glass;
      for (const key of ["brand_name", "brand_tagline"]) {
        if (!(key in values)) continue;
        const label = text(values[key], key === "brand_name" ? 40 : 48);
        if (!label) fail("Business name and tagline cannot be blank.");
        config[key] = label;
      }
      for (const key of [
        "announcement",
        "hero_eyebrow",
        "hero_description",
        "promo_title",
        "promo_description",
        "bank_details",
        "contact_email",
        "contact_phone",
        "whatsapp",
        "instagram",
        "facebook",
        "delivery_note",
      ])
        if (key in values)
          config[key] = text(values[key], key === "bank_details" ? 1000 : 320);
      for (const key of ["delivery_fee", "free_delivery_min"])
        if (key in values) config[key] = num(values[key]);
      for (const key of ["cod", "bank_enabled"])
        if (key in values) config[key] = !!values[key];
      if (!config.cod && !(config.bank_enabled && config.bank_details))
        fail("Keep at least one payment method available.");
      if (config.bank_enabled && !config.bank_details)
        fail("Add bank transfer instructions before enabling bank transfer.");
      if (config.contact_email && !validEmail(config.contact_email))
        fail("Check the contact email address.");
      for (const key of ["instagram", "facebook"])
        if (config[key] && !/^https:\/\//.test(config[key]))
          fail("Social links must start with https://.");
      if (config.whatsapp && !/^\+?[\d\s()-]{7,22}$/.test(config.whatsapp))
        fail("Use an international WhatsApp number.");
      return res
        .status(200)
        .json(
          result(
            await supabase
              .from("dr_store")
              .update({ config })
              .eq("id", "main")
              .select()
              .single(),
          ),
        );
    }
    if (resource === "product") {
      if (req.method === "DELETE") {
        result(
          await supabase.from("dr_products").delete().eq("id", num(id, 1)),
        );
        return res.status(200).json({ ok: true });
      }
      const name = required(values.name, "Product name", 100),
        price = num(values.price, 0.01),
        original_price = values.original_price
          ? num(values.original_price, price)
          : null;
      const image = mediaUrl(values.image);
      if (!image) fail("Upload a product image or provide an HTTPS image URL.");
      const p = {
        name,
        slug:
          text(values.slug, 100) ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
        category_id: num(values.category_id, 1),
        price,
        original_price,
        unit: required(values.unit, "Pack size", 50),
        stock: Math.floor(num(values.stock)),
        image,
        description: required(values.description, "Description", 2000),
        featured: !!values.featured,
      };
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug))
        fail("Use letters, numbers and hyphens for the product URL.");
      const existing = result(
        await supabase.from("dr_products").select("id").eq("slug", p.slug),
      );
      if (existing.some((row) => row.id !== Number(id)))
        fail("That product URL is already in use.");
      const q =
        req.method === "POST"
          ? supabase.from("dr_products").insert(p)
          : supabase.from("dr_products").update(p).eq("id", num(id, 1));
      return res
        .status(req.method === "POST" ? 201 : 200)
        .json(result(await q.select().single()));
    }
    if (resource === "category") {
      if (req.method === "DELETE") {
        const used = result(
          await supabase
            .from("dr_products")
            .select("id")
            .eq("category_id", num(id, 1))
            .limit(1),
        );
        if (used.length) fail("Move the products out of this category first.");
        result(await supabase.from("dr_categories").delete().eq("id", id));
        return res.status(200).json({ ok: true });
      }
      const name = required(values.name, "Category name", 70),
        slug = required(values.slug, "Category URL", 70);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
        fail("Use a lowercase category URL with hyphens.");
      const other = result(
        await supabase.from("dr_categories").select("id").eq("slug", slug),
      );
      if (other.some((v) => v.id !== Number(id)))
        fail("That category URL is already in use.");
      const cat = {
        name,
        slug,
        description: text(values.description, 180),
        image: mediaUrl(values.image) || "/images/hero.webp",
        tone: values.tone === "sage" ? "sage" : "peach",
      };
      const q =
        req.method === "POST"
          ? supabase.from("dr_categories").insert(cat)
          : supabase.from("dr_categories").update(cat).eq("id", num(id, 1));
      return res.status(200).json(result(await q.select().single()));
    }
    if (resource === "review") {
      if (req.method === "DELETE") {
        result(await supabase.from("dr_reviews").delete().eq("id", num(id, 1)));
        return res.status(200).json({ ok: true });
      }
      return res
        .status(200)
        .json(
          result(
            await supabase
              .from("dr_reviews")
              .update({ approved: !!values.approved })
              .eq("id", num(id, 1))
              .select()
              .single(),
          ),
        );
    }
    fail("Unknown store operation.");
  } catch (e) {
    return handleError(res, e);
  }
}
