import { useState, useEffect, useCallback, type FormEvent } from "react";
import { Navigate, Link } from "react-router-dom";
import {
  Plus,
  Download,
  LogOut,
  Pencil,
  Trash2,
  Package,
  ShoppingBag,
  Clock,
  Check,
  Upload,
  ArrowRight,
  ShieldCheck,
  LayoutDashboard,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../contexts/StoreContext";
import {
  api,
  getError,
  money,
  dateLabel,
  type Product,
  type Category,
  type Review,
  type Message,
  type Order,
} from "../lib/types";
import supabase from "../lib/supabase";
import { Overlay, Eyebrow, Spinner } from "../components/UI";
import { BrandingPanel } from "./Branding";
type AdminData = { orders: Order[]; reviews: Review[]; messages: Message[] };
type Editor = { kind: "product" | "category"; item?: Product | Category };
const statuses = [
  "Pending",
  "Confirmed",
  "Packing",
  "Out for delivery",
  "Delivered",
  "Cancelled",
];
export default function Admin() {
  const { session, authLoading } = useAuth();
  const { products, categories, settings, refresh, notify } = useStore();
  const [data, setData] = useState<AdminData | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState("Overview"),
    [editor, setEditor] = useState<Editor | null>(null),
    [detail, setDetail] = useState<Order | null>(null),
    [confirm, setConfirm] = useState<{
      resource: string;
      id: number;
      name: string;
    } | null>(null),
    [query, setQuery] = useState("");
  const token = session?.access_token;
  const load = useCallback(async () => {
    if (!token) return;
    try {
      setData(await api<AdminData>("/api/manage", "GET", undefined, token));
      setError("");
    } catch (e) {
      setError(getError(e));
    }
  }, [token]);
  useEffect(() => {
    void load();
  }, [load]);
  const mutate = async (method: string, body: unknown) => {
    setBusy(true);
    try {
      await api("/api/manage", method, body, token);
      await Promise.all([load(), refresh()]);
      notify("Store updated successfully.");
      return true;
    } catch (e) {
      notify(getError(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  if (authLoading) return <Spinner />;
  if (!session) return <Navigate to="/login?next=admin" replace />;
  if (!data && !error) return <Spinner label="Opening owner dashboard" />;
  if (!data)
    return (
      <main className="container page narrow">
        <div className="panel">
          <ShieldCheck size={30} />
          <h1>Owner access only</h1>
          <p>{error}</p>
          <p>Signed in as {session.user.email}</p>
          <div className="button-row">
            <button
              className="btn"
              onClick={() => void supabase.auth.signOut()}
            >
              Sign out
            </button>
            <Link className="btn btn-outline" to="/">
              Back to the market
            </Link>
          </div>
        </div>
      </main>
    );
  const orders = data.orders;
  const editSettings = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const values: Record<string, unknown> = Object.fromEntries(f);
    if (tab === "Settings") {
      values.cod = f.has("cod");
      values.bank_enabled = f.has("bank_enabled");
    }
    await mutate("PUT", { resource: "settings", values });
  };
  const backup = () => {
    const file = new Blob(
      [
        JSON.stringify(
          {
            exported_at: new Date().toISOString(),
            version: 1,
            products,
            categories,
            settings,
            ...data,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dijla-ravi-store-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("Store backup downloaded. Keep it in a secure location.");
  };
  return (
    <main className="container page admin-page">
      <Eyebrow>Private owner workspace</Eyebrow>
      <div className="section-heading">
        <h1>Store Dashboard</h1>
        <button
          className="text-link"
          onClick={() => void supabase.auth.signOut()}
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>
      <nav className="admin-tabs" aria-label="Dashboard sections">
        {[
          "Overview",
          "Products",
          "Categories",
          "Orders",
          "Settings",
          "Branding",
          "Banners",
          "Reviews",
          "Inbox",
        ].map((n) => (
          <button
            key={n}
            className={tab === n ? "active" : ""}
            onClick={() => {
              setTab(n);
              setQuery("");
            }}
          >
            {n}
          </button>
        ))}
      </nav>
      {error && <p className="error-box">{error}</p>}
      {tab === "Overview" && (
        <>
          <div className="stat-grid">
            {[
              [ShoppingBag, "Total orders", orders.length],
              [
                LayoutDashboard,
                "Total sales",
                money(
                  orders
                    .filter((o) => o.status === "Delivered")
                    .reduce((s, o) => s + o.total, 0),
                ),
              ],
              [
                Clock,
                "Pending orders",
                orders.filter((o) => o.status === "Pending").length,
              ],
              [
                Check,
                "Completed orders",
                orders.filter((o) => o.status === "Delivered").length,
              ],
            ].map(([Icon, label, num]) => {
              const Symbol = Icon as typeof Package;
              return (
                <div className="panel stat" key={String(label)}>
                  <Symbol size={20} />
                  <small>{String(label)}</small>
                  <b>{String(num)}</b>
                </div>
              );
            })}
          </div>
          <div className="panel">
            <h2>Recent orders</h2>
            {orders.length ? (
              orders.slice(0, 5).map((o) => (
                <button
                  className="admin-row"
                  key={o.id}
                  onClick={() => setDetail(o)}
                >
                  <span>
                    <b>{o.order_number}</b>
                    <small>
                      {o.name} · {dateLabel(o.created_at)}
                    </small>
                  </span>
                  <span className="status-pill">{o.status}</span>
                  <strong>{money(o.total)}</strong>
                  <ArrowRight size={16} />
                </button>
              ))
            ) : (
              <p className="muted">
                No orders yet. New storefront orders will appear here.
              </p>
            )}
          </div>
          <div className="help-strip">
            <div>
              <h3>Store backup</h3>
              <p>
                Export the catalogue, orders, customer messages and settings.
                Store the file securely.
              </p>
            </div>
            <button className="btn btn-outline" onClick={backup}>
              <Download size={15} />
              Export JSON
            </button>
          </div>
        </>
      )}
      {tab === "Products" && (
        <section>
          <div className="admin-toolbar">
            <input
              placeholder="Find a product…"
              aria-label="Find a product"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              className="btn"
              onClick={() => setEditor({ kind: "product" })}
            >
              <Plus size={16} />
              Add product
            </button>
          </div>
          <div className="panel admin-list">
            {products
              .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
              .map((p) => (
                <div className="admin-row" key={p.id}>
                  <img src={p.image} alt="" />
                  <span className="row-title">
                    <b>{p.name}</b>
                    <small>
                      {p.unit} · {p.stock} in stock
                    </small>
                  </span>
                  <strong>{money(p.price)}</strong>
                  <button
                    className="icon-btn"
                    aria-label={`Edit ${p.name}`}
                    onClick={() => setEditor({ kind: "product", item: p })}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-btn"
                    aria-label={`Delete ${p.name}`}
                    onClick={() =>
                      setConfirm({
                        resource: "product",
                        id: p.id,
                        name: p.name,
                      })
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
          </div>
        </section>
      )}
      {tab === "Categories" && (
        <section>
          <div className="admin-toolbar">
            <h2>Collections</h2>
            <button
              className="btn"
              onClick={() => setEditor({ kind: "category" })}
            >
              <Plus size={16} />
              Add category
            </button>
          </div>
          <div className="panel admin-list">
            {categories.map((c) => (
              <div key={c.id} className="admin-row">
                <img src={c.image} alt="" />
                <span className="row-title">
                  <b>{c.name}</b>
                  <small>
                    {products.filter((p) => p.category_id === c.id).length}{" "}
                    products · /{c.slug}
                  </small>
                </span>
                <button
                  className="icon-btn"
                  aria-label={`Edit ${c.name}`}
                  onClick={() => setEditor({ kind: "category", item: c })}
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="icon-btn"
                  aria-label={`Delete ${c.name}`}
                  onClick={() =>
                    setConfirm({ resource: "category", id: c.id, name: c.name })
                  }
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
      {tab === "Orders" && (
        <section className="panel">
          <h2>Customer orders</h2>
          <input
            className="admin-search"
            placeholder="Search name or order number…"
            aria-label="Search orders"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {orders
            .filter((o) =>
              `${o.name} ${o.order_number}`
                .toLowerCase()
                .includes(query.toLowerCase()),
            )
            .map((o) => (
              <button
                className="admin-row"
                key={o.id}
                onClick={() => setDetail(o)}
              >
                <span className="row-title">
                  <b>{o.order_number}</b>
                  <small>
                    {o.name} · {o.city}
                  </small>
                </span>
                <span className="status-pill">{o.status}</span>
                <b>{money(o.total)}</b>
                <ArrowRight size={15} />
              </button>
            ))}
          {!orders.length && (
            <p className="muted">There are no customer orders yet.</p>
          )}
        </section>
      )}
      {tab === "Settings" && settings && (
        <form className="panel stack-form" onSubmit={editSettings}>
          <h2>Delivery & payment</h2>
          <div className="form-grid">
            <label>
              Delivery fee (AED)
              <input
                type="number"
                name="delivery_fee"
                step=".01"
                min="0"
                required
                defaultValue={settings.delivery_fee}
              />
            </label>
            <label>
              Free delivery threshold (AED)
              <input
                type="number"
                name="free_delivery_min"
                step=".01"
                min="0"
                required
                defaultValue={settings.free_delivery_min}
              />
            </label>
            <label className="wide">
              Delivery information
              <textarea
                name="delivery_note"
                defaultValue={settings.delivery_note}
                rows={2}
              />
            </label>
          </div>
          <label className="check-label">
            <input name="cod" type="checkbox" defaultChecked={settings.cod} />
            Enable cash on delivery
          </label>
          <label className="check-label">
            <input
              name="bank_enabled"
              type="checkbox"
              defaultChecked={settings.bank_enabled}
            />
            Enable bank transfer
          </label>
          <label>
            Bank transfer instructions
            <textarea
              name="bank_details"
              defaultValue={settings.bank_details}
              rows={3}
              placeholder="Add verified bank details before enabling bank transfer."
            />
          </label>
          <h2>Customer contact channels</h2>
          <p className="muted">
            Leave unverified channels empty. Only saved details appear on the
            storefront.
          </p>
          <div className="form-grid">
            {(
              [
                ["contact_email", "Contact email", "email"],
                ["contact_phone", "Business phone", "tel"],
                ["whatsapp", "WhatsApp (international number)", "tel"],
                ["instagram", "Instagram URL", "url"],
                ["facebook", "Facebook URL", "url"],
              ] as const
            ).map(([k, t, type]) => (
              <label key={k}>
                {t}
                <input type={type} name={k} defaultValue={settings[k]} />
              </label>
            ))}
          </div>
          <button className="btn" disabled={busy}>
            {busy ? "Saving…" : "Save Settings"}
            <Check size={16} />
          </button>
        </form>
      )}
      {tab === "Branding" && settings && token && (
        <BrandingPanel
          key={`${settings.brand_name}-${settings.logo_image}-${settings.theme}-${settings.theme_primary}-${settings.theme_accent}-${settings.theme_background}-${settings.glass}`}
          settings={settings}
          token={token}
          busy={busy}
          onSaved={async () => {
            await Promise.all([load(), refresh()]);
          }}
        />
      )}
      {tab === "Banners" && settings && (
        <form className="panel stack-form" onSubmit={editSettings}>
          <h2>Storefront banners</h2>
          <p className="muted">
            Publish copy and photography across the storefront. Use a hosted
            image URL, or keep the original market photography.
          </p>
          <label>
            Hero photograph
            <input
              name="hero_image"
              defaultValue={settings.hero_image || "/images/hero.webp"}
            />
          </label>
          <label>
            Promotional photograph
            <input
              name="promo_image"
              defaultValue={settings.promo_image || "/images/vegetables.webp"}
            />
          </label>
          {(
            [
              ["announcement", "Announcement bar"],
              ["hero_eyebrow", "Hero eyebrow"],
              ["hero_description", "Hero description"],
              ["promo_title", "Promotional heading"],
              ["promo_description", "Promotional description"],
            ] as const
          ).map(([k, t]) => (
            <label key={k}>
              {t}
              <textarea
                name={k}
                defaultValue={settings[k]}
                maxLength={320}
                required
                rows={2}
              />
            </label>
          ))}
          <button className="btn" disabled={busy}>
            {busy ? "Saving…" : "Publish Banners"}
            <Check size={16} />
          </button>
        </form>
      )}
      {tab === "Reviews" && (
        <section className="panel">
          <h2>Verified customer reviews</h2>
          <p className="muted">
            Only customers with delivered orders can submit a review.
          </p>
          {data.reviews.length ? (
            data.reviews.map((r) => (
              <div className="moderation" key={r.id}>
                <b>
                  {r.name} · {"★".repeat(r.rating)}
                </b>
                <p>{r.body}</p>
                <small>
                  {dateLabel(r.created_at)} ·{" "}
                  {r.approved ? "Published" : "Awaiting approval"}
                </small>
                <div className="button-row">
                  <button
                    disabled={busy}
                    className="btn btn-outline"
                    onClick={() =>
                      void mutate("PUT", {
                        resource: "review",
                        id: r.id,
                        values: { approved: !r.approved },
                      })
                    }
                  >
                    {r.approved ? "Unpublish" : "Approve review"}
                  </button>
                  <button
                    className="text-link"
                    onClick={() =>
                      setConfirm({
                        resource: "review",
                        id: r.id,
                        name: "this review",
                      })
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="info-box">No reviews have been submitted yet.</div>
          )}
        </section>
      )}
      {tab === "Inbox" && (
        <section className="panel">
          <h2>Customer inbox</h2>
          <p className="muted">
            {data.messages.filter((m) => m.kind === "newsletter").length}{" "}
            newsletter subscribers ·{" "}
            {data.messages.filter((m) => m.kind === "contact").length} enquiries
          </p>
          {data.messages.length ? (
            data.messages.map((m) => (
              <article className="moderation" key={m.id}>
                <span className="status-pill">
                  {m.kind === "newsletter" ? "Subscription" : "Enquiry"}
                </span>
                <h3>{m.name || m.email}</h3>
                <a className="text-link" href={`mailto:${m.email}`}>
                  {m.email}
                </a>
                <p>{m.body}</p>
                <small>{dateLabel(m.created_at)}</small>
              </article>
            ))
          ) : (
            <div className="info-box">
              Customer messages and newsletter subscriptions will appear here.
            </div>
          )}
        </section>
      )}
      {editor && (
        <EditorDialog
          editor={editor}
          onClose={() => setEditor(null)}
          onSave={async (values) => {
            const ok = await mutate(editor.item ? "PUT" : "POST", {
              resource: editor.kind,
              id: editor.item?.id,
              values,
            });
            if (ok) setEditor(null);
          }}
          busy={busy}
          token={token!}
        />
      )}{" "}
      {confirm && (
        <Overlay title="Confirm deletion" onClose={() => setConfirm(null)}>
          <Eyebrow>Confirm action</Eyebrow>
          <h2>Delete {confirm.name}?</h2>
          <p>
            This action cannot be undone. Existing order receipts are preserved.
          </p>
          <div className="button-row">
            <button
              className="btn btn-outline"
              onClick={() => setConfirm(null)}
            >
              Keep it
            </button>
            <button
              className="btn"
              disabled={busy}
              onClick={async () => {
                if (await mutate("DELETE", confirm)) setConfirm(null);
              }}
            >
              Delete
            </button>
          </div>
        </Overlay>
      )}
      {detail && (
        <Overlay
          title="Order details"
          kind="order-dialog"
          onClose={() => setDetail(null)}
        >
          <Eyebrow>Order details</Eyebrow>
          <h2>{detail.order_number}</h2>
          <p>
            {dateLabel(detail.created_at)} · {detail.payment}
          </p>
          <div className="info-box">
            <b>{detail.name}</b>
            <br />
            {detail.phone}
            <br />
            {detail.email && (
              <>
                {detail.email}
                <br />
              </>
            )}
            {detail.address}, {detail.city}
            {detail.instructions && <p>Delivery note: {detail.instructions}</p>}
          </div>
          {detail.items.map((i) => (
            <div className="receipt-item" key={i.id}>
              <span>
                {i.name}
                <small>
                  {i.quantity} × {i.unit}
                </small>
              </span>
              <b>{money(i.price * i.quantity)}</b>
            </div>
          ))}
          <div className="totals-line">
            <span>Delivery</span>
            <b>{money(detail.delivery_fee)}</b>
          </div>
          <div className="totals-line total">
            <b>Total</b>
            <b>{money(detail.total)}</b>
          </div>
          <label className="standalone-label">
            Fulfilment status
            <select
              value={detail.status}
              disabled={busy}
              onChange={async (e) => {
                setBusy(true);
                try {
                  const updated = await api<Order>(
                    "/api/orders",
                    "PUT",
                    { id: detail.id, status: e.target.value },
                    token,
                  );
                  await load();
                  setDetail(updated);
                  notify("Order status updated.");
                } catch (err) {
                  notify(getError(err));
                } finally {
                  setBusy(false);
                }
              }}
            >
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </Overlay>
      )}
    </main>
  );
}
function EditorDialog({
  editor,
  onClose,
  onSave,
  busy,
  token,
}: {
  editor: Editor;
  onClose: () => void;
  onSave: (v: Record<string, unknown>) => Promise<void>;
  busy: boolean;
  token: string;
}) {
  const { categories, notify } = useStore();
  const p = editor.item as Product | undefined,
    c = editor.item as Category | undefined;
  const [image, setImage] = useState(editor.item?.image || ""),
    [uploading, setUploading] = useState(false);
  const isProduct = editor.kind === "product";
  return (
    <Overlay title="Edit store item" kind="editor-dialog" onClose={onClose}>
      <Eyebrow>Catalogue manager</Eyebrow>
      <h2>
        {editor.item ? "Edit" : "Add"} {editor.kind}
      </h2>
      <form
        className="stack-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          await onSave({
            ...Object.fromEntries(f),
            image,
            featured: f.has("featured"),
          });
        }}
      >
        <div className="form-grid">
          <label className="wide">
            Name
            <input name="name" required defaultValue={editor.item?.name} />
          </label>
          <label className="wide">
            URL slug
            <input
              name="slug"
              required={!isProduct}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              defaultValue={editor.item?.slug}
              placeholder="e.g. fresh-apples"
            />
          </label>
          <label className="wide">
            Description
            <textarea
              name="description"
              required
              defaultValue={editor.item?.description}
              rows={3}
            />
          </label>
          {isProduct ? (
            <>
              <label>
                Price (AED)
                <input
                  type="number"
                  min="0.01"
                  step=".01"
                  name="price"
                  required
                  defaultValue={p?.price}
                />
              </label>
              <label>
                Original price (optional)
                <input
                  type="number"
                  min="0.01"
                  step=".01"
                  name="original_price"
                  defaultValue={p?.original_price || ""}
                />
              </label>
              <label>
                Category
                <select name="category_id" defaultValue={p?.category_id}>
                  {categories.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Pack size
                <input
                  name="unit"
                  required
                  defaultValue={p?.unit}
                  placeholder="e.g. 1 kg"
                />
              </label>
              <label>
                Available stock
                <input
                  type="number"
                  min="0"
                  step="1"
                  name="stock"
                  required
                  defaultValue={p?.stock ?? 0}
                />
              </label>
              <label className="check-label">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={p?.featured}
                />
                Featured product
              </label>
            </>
          ) : (
            <label>
              Collection tone
              <select name="tone" defaultValue={c?.tone || "sage"}>
                <option value="sage">Soft sage</option>
                <option value="peach">Warm peach</option>
              </select>
            </label>
          )}
        </div>
        <label>
          Image URL
          <input
            value={image}
            onChange={(e) => setImage(e.target.value)}
            required
            placeholder="https://… or upload below"
          />
        </label>
        <label className="upload-control">
          <Upload size={16} />
          {uploading ? "Uploading…" : "Upload product image"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (file.size > 2800000) {
                notify("Choose an image smaller than 2.8 MB.");
                return;
              }
              setUploading(true);
              try {
                const base64 = await new Promise<string>((resolve, reject) => {
                  const reader = new FileReader();
                  reader.onload = () =>
                    resolve(String(reader.result).split(",")[1]);
                  reader.onerror = () =>
                    reject(new Error("Unable to read that image."));
                  reader.readAsDataURL(file);
                });
                const r = await api<{ url: string }>(
                  "/api/upload",
                  "POST",
                  { fileBase64: base64, contentType: file.type },
                  token,
                );
                setImage(r.url);
                notify("Image uploaded. Save to publish.");
              } catch (err) {
                notify(getError(err));
              } finally {
                setUploading(false);
              }
            }}
          />
        </label>
        {image && (
          <img
            className="upload-preview"
            src={image}
            alt="Product image preview"
          />
        )}
        <button className="btn full" disabled={busy || uploading}>
          {busy ? "Saving…" : "Save " + editor.kind}
          <Check size={16} />
        </button>
      </form>
    </Overlay>
  );
}
