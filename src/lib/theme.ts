import { useEffect } from "react";
import type { Settings } from "./types";

/**
 * Storefront themes.
 *
 * A theme is just a set of CSS custom properties applied to <html>. The
 * stylesheet (src/index.css) reads these variables everywhere, so a theme
 * switch re-skins the whole site without a rebuild. Saved in `dr_store.config`
 * by Store admin → Branding and applied on every page load.
 */
export type ThemeId =
  | "heritage"
  | "sage"
  | "midnight"
  | "terracotta"
  | "ocean"
  | "blush"
  | "monochrome"
  | "custom";

export type Theme = {
  id: ThemeId;
  name: string;
  description: string;
  vars: {
    forest: string;   // deep brand colour: headings, footer, buttons
    leaf: string;     // secondary/interactive colour
    cream: string;    // page wash behind glass panels
    gold: string;     // accent: highlights, focus rings, badges
    text: string;     // body copy
    border: string;   // hairlines
    muted: string;    // secondary copy
    glass: string;    // translucent panel fill (rgba)
  };
};

export const THEMES: Theme[] = [
  {
    id: "heritage",
    name: "Heritage Gold",
    description: "Deep forest green with antique gold. The original Dijla Ravi look.",
    vars: {
      forest: "#163d2b",
      leaf: "#6f9b55",
      cream: "#f7f5ec",
      gold: "#e9b949",
      text: "#252b25",
      border: "#e8e9e1",
      muted: "#6b7066",
      glass: "rgba(255, 255, 255, 0.62)",
    },
  },
  {
    id: "sage",
    name: "Sage Garden",
    description: "Soft sage and olive. Calm, herbal, farmers'-market light.",
    vars: {
      forest: "#3c5340",
      leaf: "#8ba888",
      cream: "#f4f6ef",
      gold: "#c9a86a",
      text: "#2a3129",
      border: "#e2e7dc",
      muted: "#6d7568",
      glass: "rgba(255, 255, 255, 0.58)",
    },
  },
  {
    id: "midnight",
    name: "Midnight Market",
    description: "Dark green-black panels with warm gold type. Evening luxe.",
    vars: {
      forest: "#e9dfc4",
      leaf: "#9fbf87",
      cream: "#11170f",
      gold: "#d8ac5c",
      text: "#ece7d8",
      border: "#2b352a",
      muted: "#a8b2a1",
      glass: "rgba(30, 41, 28, 0.62)",
    },
  },
  {
    id: "terracotta",
    name: "Terracotta",
    description: "Sun-baked clay with cream stone. Warm and market-square earthy.",
    vars: {
      forest: "#7a3d24",
      leaf: "#c07a4c",
      cream: "#fbf3e9",
      gold: "#d9a25f",
      text: "#3a2a22",
      border: "#eddfd1",
      muted: "#7d6a5d",
      glass: "rgba(255, 251, 246, 0.6)",
    },
  },
  {
    id: "ocean",
    name: "Coastal Blue",
    description: "Deep teal with sea-glass accents. Fresh and clean.",
    vars: {
      forest: "#10424d",
      leaf: "#4f9aa8",
      cream: "#eff6f7",
      gold: "#e0b45c",
      text: "#22333a",
      border: "#dbeaec",
      muted: "#647a80",
      glass: "rgba(255, 255, 255, 0.58)",
    },
  },
  {
    id: "blush",
    name: "Rose Market",
    description: "Muted rose and plum. Soft, gifting-friendly storefront.",
    vars: {
      forest: "#5f2338",
      leaf: "#b3667f",
      cream: "#fcf3f4",
      gold: "#d9a2a9",
      text: "#3a2530",
      border: "#f0dfe2",
      muted: "#7e6570",
      glass: "rgba(255, 255, 255, 0.6)",
    },
  },
  {
    id: "monochrome",
    name: "Editorial Mono",
    description: "Ink black, paper white, one brass accent. Gallery-like.",
    vars: {
      forest: "#1c1c1a",
      leaf: "#5c5c56",
      cream: "#f6f6f3",
      gold: "#b08d57",
      text: "#22221f",
      border: "#e4e4df",
      muted: "#6f6f69",
      glass: "rgba(255, 255, 255, 0.66)",
    },
  },
];

export const CUSTOM_THEME_LABEL = "Custom";

export function getTheme(id: string | undefined): Theme {
  const found = THEMES.find((t) => t.id === id);
  if (found) return found;
  if (id === "custom") return { ...THEMES[0], id: "custom", name: "Custom" };
  return THEMES[0];
}

/** Build the CSS variable map for a settings object. */
export function themeVars(settings: Settings | null | undefined) {
  const base = getTheme(settings?.theme);
  const vars = { ...base.vars };
  if (settings?.theme === "custom") {
    if (isHex(settings.theme_primary)) vars.forest = settings.theme_primary!;
    if (isHex(settings.theme_accent)) vars.gold = settings.theme_accent!;
    if (isHex(settings.theme_background)) vars.cream = settings.theme_background!;
    // Derive a readable secondary colour and glass tint from the custom set.
    vars.leaf = isHex(settings.theme_primary)
      ? mix(settings.theme_primary!, settings.theme_accent || base.vars.gold, 0.45)
      : base.vars.leaf;
    vars.border = mix(vars.cream, vars.forest, 0.14);
    vars.muted = mix(vars.cream, vars.forest, 0.45);
    vars.text = contrastOn(vars.cream);
    vars.forest = ensureContrast(vars.forest, vars.cream);
    vars.glass = withAlpha(vars.cream, isDark(vars.cream) ? 0.42 : 0.62);
  }
  return vars;
}

/** Apply the theme + branding to the document. Called from StoreProvider. */
export function applyBranding(settings: Settings | null | undefined) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const vars = themeVars(settings);
  root.style.setProperty("--forest", vars.forest);
  root.style.setProperty("--leaf", vars.leaf);
  root.style.setProperty("--cream", vars.cream);
  root.style.setProperty("--gold", vars.gold);
  root.style.setProperty("--text", vars.text);
  root.style.setProperty("--border", vars.border);
  root.style.setProperty("--muted", vars.muted);
  root.style.setProperty("--glass-fill", vars.glass);
  root.dataset.theme = settings?.theme || "heritage";
  root.dataset.glass = settings?.glass === false ? "off" : "on";
  root.dataset.scheme = isDark(vars.cream) ? "dark" : "light";
  document.title = `${settings?.brand_name || "Dijla Ravi"} — Fresh Fruits & Vegetables`;
}

/** React hook: re-applies branding whenever settings change. */
export function useBranding(settings: Settings | null | undefined) {
  useEffect(() => {
    applyBranding(settings);
  }, [settings]);
}

/* ---------------------------------------------------------------- helpers */

function isHex(v?: string | null): boolean {
  return !!v && /^#[0-9a-f]{6}$/i.test(v.trim());
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ] as const;
}

function rgbToHex(r: number, g: number, b: number) {
  const c = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Linear blend: 0 = a, 1 = b. */
export function mix(a: string, b: string, t: number) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function isDark(hex: string) {
  return luminance(hex) < 0.42;
}

export function contrastOn(background: string) {
  return isDark(background) ? "#f2efe6" : "#22261f";
}

/** Keep foreground readable on the given background. */
export function ensureContrast(fg: string, bg: string) {
  const diff = Math.abs(luminance(fg) - luminance(bg));
  if (diff > 0.28) return fg;
  return isDark(bg) ? "#f4efe2" : "#1d2419";
}

export function withAlpha(hex: string, alpha: number) {
  if (!isHex(hex)) return `rgba(255,255,255,${alpha})`;
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
