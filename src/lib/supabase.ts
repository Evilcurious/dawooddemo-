import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * True when the public Supabase settings were present at build time.
 *
 * Vite inlines `import.meta.env.VITE_*` values, so a missing variable means
 * the build had no database configuration. Without this guard
 * `createClient()` throws during render and the whole storefront shows a
 * blank page, which is worse than an on-screen notice.
 */
export const supabaseConfigured = Boolean(url && key);

const supabase = createClient(
  url || "https://not-configured.supabase.co",
  key || "public-anon-key-not-configured",
);

export default supabase;
