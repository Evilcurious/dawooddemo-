import { useEffect, useRef, useState } from "react";
import { Check, Upload, RotateCcw, Sparkles } from "lucide-react";
import { useStore } from "../contexts/StoreContext";
import { api, getError, type Settings } from "../lib/types";
import { THEMES, themeVars, applyBranding, type ThemeId } from "../lib/theme";
import { CURRENCIES } from "../lib/currency";

type Props = {
  settings: Settings;
  token: string;
  busy: boolean;
  onSaved: () => Promise<void> | void;
};

const DEFAULTS = {
  brand_name: "Dijla Ravi",
  brand_tagline: "FOODSTUFF TRADING LLC",
  logo_image: "/images/logo.webp",
  theme: "heritage" as ThemeId,
  theme_primary: "#163d2b",
  theme_accent: "#e9b949",
  theme_background: "#f7f5ec",
};

/**
 * Store admin → Branding.
 * Changes the wordmark, tagline, logo, colour theme (7 presets + custom) and
 * whether the glass effect is used. Saved into dr_store.config via
 * PUT /api/manage { resource: "settings" }.
 */
export function BrandingPanel({ settings, token, busy, onSaved }: Props) {
  const { notify } = useStore();
  const [name, setName] = useState(settings.brand_name || DEFAULTS.brand_name);
  const [tagline, setTagline] = useState(
    settings.brand_tagline || DEFAULTS.brand_tagline,
  );
  const [logo, setLogo] = useState(settings.logo_image || DEFAULTS.logo_image);
  const [theme, setTheme] = useState<string>(settings.theme || "heritage");
  const [primary, setPrimary] = useState(
    settings.theme_primary || DEFAULTS.theme_primary,
  );
  const [accent, setAccent] = useState(
    settings.theme_accent || DEFAULTS.theme_accent,
  );
  const [background, setBackground] = useState(
    settings.theme_background || DEFAULTS.theme_background,
  );
  const [glass, setGlass] = useState(settings.glass !== false);
  const [uploading, setUploading] = useState(false);
  // Leaving the tab without saving must not leave the site previewing a theme.
  const saved = useRef(settings);
  useEffect(() => {
    saved.current = settings;
  }, [settings]);
  useEffect(() => () => applyBranding(saved.current), []);

  // Live preview: repaint CSS variables while the admin is choosing.
  useEffect(() => {
    const root = document.documentElement;
    const vars = themeVars({
      theme,
      theme_primary: primary,
      theme_accent: accent,
      theme_background: background,
    } as Settings);
    Object.entries({
      "--forest": vars.forest,
      "--leaf": vars.leaf,
      "--cream": vars.cream,
      "--gold": vars.gold,
      "--text": vars.text,
      "--border": vars.border,
      "--muted": vars.muted,
      "--glass-fill": vars.glass,
    }).forEach(([k, v]) => root.style.setProperty(k, v));
    root.dataset.glass = glass ? "on" : "off";
  }, [theme, primary, accent, background, glass]);

  const save = async () => {
    try {
      await api(
        "/api/manage",
        "PUT",
        {
          resource: "settings",
          values: {
            brand_name: name,
            brand_tagline: tagline,
            logo_image: logo,
            theme,
            theme_primary: primary,
            theme_accent: accent,
            theme_background: background,
            glass,
          },
        },
        token,
      );
      await onSaved();
      notify("Branding saved. Every visitor sees the new look.");
    } catch (e) {
      notify(getError(e));
    }
  };

  const upload = async (file: File) => {
    if (file.size > 2800000) {
      notify("Choose an image smaller than 2.8 MB.");
      return;
    }
    setUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve(String(reader.result).split(",")[1] || "");
        reader.onerror = () => reject(new Error("Unable to read that image."));
        reader.readAsDataURL(file);
      });
      const r = await api<{ url: string }>(
        "/api/upload",
        "POST",
        { fileBase64: base64, contentType: file.type },
        token,
      );
      setLogo(r.url);
      notify("Logo uploaded. Save to publish.");
    } catch (e) {
      notify(getError(e));
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="stack-form">
      <div className="panel">
        <h2>Brand identity</h2>
        <p className="muted">
          The logo and wordmark appear in the header, footer, mobile menu and
          browser tab.
        </p>
        <div className="branding-logo-row">
          <img src={logo} alt="Current logo" className="branding-logo-preview" />
          <div className="stack-form" style={{ flex: 1 }}>
            <label>
              Business name
              <input
                value={name}
                maxLength={40}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <label>
              Tagline
              <input
                value={tagline}
                maxLength={48}
                onChange={(e) => setTagline(e.target.value)}
              />
            </label>
          </div>
        </div>
        <label>
          Logo image URL
          <input
            value={logo}
            onChange={(e) => setLogo(e.target.value)}
            placeholder="/images/logo.webp or https://…"
          />
        </label>
        <label className="upload-control">
          <Upload size={16} />
          {uploading ? "Uploading…" : "Upload a new logo"}
          <input
            type="file"
            accept="image/png,image/webp,image/jpeg"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
            }}
          />
        </label>
        <p className="muted small-label">
          A square PNG or WebP with a transparent background works best. The
          logo is shown at 57 × 57 px in the header.
        </p>
      </div>

      <div className="panel">
        <h2>Theme</h2>
        <p className="muted">
          Seven ready-made palettes, or set your own colours. Changes preview
          instantly in this dashboard.
        </p>
        <div className="theme-grid">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`theme-swatch ${theme === t.id ? "active" : ""}`}
              onClick={() => setTheme(t.id as ThemeId)}
              aria-pressed={theme === t.id}
            >
              <span
                className="theme-preview"
                style={{
                  background: t.vars.cream,
                  color: t.vars.forest,
                  borderColor: t.vars.border,
                }}
              >
                <i style={{ background: t.vars.forest }} />
                <i style={{ background: t.vars.leaf }} />
                <i style={{ background: t.vars.gold }} />
              </span>
              <b>{t.name}</b>
              <small>{t.description}</small>
            </button>
          ))}
          <button
            type="button"
            className={`theme-swatch ${theme === "custom" ? "active" : ""}`}
            onClick={() => setTheme("custom")}
            aria-pressed={theme === "custom"}
          >
            <span
              className="theme-preview"
              style={{
                background: background,
                color: primary,
                borderColor: primary,
              }}
            >
              <i style={{ background: primary }} />
              <i style={{ background: accent }} />
              <i style={{ background: background }} />
            </span>
            <b>
              <Sparkles size={13} /> Custom theme
            </b>
            <small>Pick your own primary, accent and background colours.</small>
          </button>
        </div>

        {theme === "custom" && (
          <div className="custom-theme">
            <label>
              Primary colour
              <span className="color-input">
                <input
                  type="color"
                  value={primary}
                  onChange={(e) => setPrimary(e.target.value)}
                />
                <input
                  value={primary}
                  onChange={(e) => setPrimary(e.target.value)}
                  pattern="^#[0-9a-fA-F]{6}$"
                  aria-label="Primary colour hex"
                />
              </span>
            </label>
            <label>
              Accent colour
              <span className="color-input">
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                />
                <input
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  pattern="^#[0-9a-fA-F]{6}$"
                  aria-label="Accent colour hex"
                />
              </span>
            </label>
            <label>
              Page background
              <span className="color-input">
                <input
                  type="color"
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                />
                <input
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                  pattern="^#[0-9a-fA-F]{6}$"
                  aria-label="Background colour hex"
                />
              </span>
            </label>
            <p className="muted small-label">
              Headings, buttons and the footer use the primary colour. Accent is
              used for badges, stars and focus rings. Text contrast is corrected
              automatically so copy stays readable.
            </p>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>Glass effect</h2>
        <label className="check-label">
          <input
            type="checkbox"
            checked={glass}
            onChange={(e) => setGlass(e.target.checked)}
          />
          Use frosted-glass panels over the page background
        </label>
        <p className="muted small-label">
          Panels, the header, drawers and the mobile bar get a translucent,
          blurred surface. Turn it off for flat, solid panels — useful on busy
          product photography.
        </p>
      </div>

      <div className="panel">
        <h2>Currency (public)</h2>
        <p className="muted">
          Visitors can switch between the currencies below from the header. All
          prices and order records stay in AED; the other currencies are display
          conversions using the rates in <code>src/lib/currency.ts</code>.
        </p>
        <ul className="rate-list">
          {CURRENCIES.map((c) => (
            <li key={c.code}>
              <b>{c.code}</b> {c.label}
              <span>
                {c.code === "AED" ? "base currency" : `1 AED ≈ ${c.rate} ${c.code}`}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="button-row">
        <button className="btn" disabled={busy} onClick={() => void save()}>
          <Check size={16} />
          {busy ? "Saving…" : "Save branding"}
        </button>
        <button
          className="btn btn-outline"
          type="button"
          onClick={() => {
            setName(DEFAULTS.brand_name);
            setTagline(DEFAULTS.brand_tagline);
            setLogo(DEFAULTS.logo_image);
            setTheme(DEFAULTS.theme);
            setPrimary(DEFAULTS.theme_primary);
            setAccent(DEFAULTS.theme_accent);
            setBackground(DEFAULTS.theme_background);
            setGlass(true);
          }}
        >
          <RotateCcw size={15} />
          Reset to defaults
        </button>
      </div>
    </section>
  );
}
