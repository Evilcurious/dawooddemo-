import { createClient } from '@supabase/supabase-js';
import { triggerRestore } from './db-wake.js';

// Server-side settings. Both are required: the URL comes from the
// NEXT_PUBLIC_ prefixed variable (matching the browser client) and the
// service-role key must only ever exist in this serverless runtime.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * True when the deployment has database credentials. Handlers check this so a
 * missing variable produces an actionable JSON error instead of a crash.
 */
export const databaseConfigured = Boolean(SUPABASE_URL && SERVICE_ROLE_KEY);

export const databaseError =
  'The store database is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL, ' +
  'VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY ' +
  'in the Vercel project settings, then redeploy.';

const supabase = createClient(
  SUPABASE_URL || 'https://not-configured.supabase.co',
  SERVICE_ROLE_KEY || 'service-role-key-not-configured',
  {
    global: {
      fetch: async (url, options) => {
        const res = await fetch(url, options);
        if (!res.ok && res.status >= 500) triggerRestore();
        return res;
      },
    },
  }
);

export default supabase;
