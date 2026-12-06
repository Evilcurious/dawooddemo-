# Dijla Ravi — storefront (React + TypeScript + Vite)

Deployed on Vercel as **https://dawooddemo.vercel.app** (project `dawooddemo`).
The storefront talks to Vercel serverless routes in `api/`, which talk to
Supabase. See `STORE-OPERATIONS.md` for the operating notes.

Live backend: Supabase project `dawooddemo` (`sulohvqfaipzlxadlqon`, eu-central-1).
Owner sign-in: `/login?next=admin` → `evilcurious6@gmail.com` (the account is
listed in `dr_admins`; change the password from `/account` after first sign-in).

## Backend setup (required for catalogue, orders and owner sign-in)

1. Create/choose a Supabase project.
2. Run `supabase/schema.sql` (and optionally `supabase/seed-catalog.sql`) in
   the Supabase SQL editor.
3. Add these variables in Vercel → project `dawooddemo` → Settings →
   Environment Variables (Production + Preview), then redeploy:

   | Key | Used by |
   | --- | --- |
   | `VITE_SUPABASE_URL` | browser client |
   | `VITE_SUPABASE_ANON_KEY` | browser client |
   | `NEXT_PUBLIC_SUPABASE_URL` | serverless API |
   | `SUPABASE_SERVICE_ROLE_KEY` | serverless API (server only, never `VITE_`) |

4. Owner access: create the Supabase Auth user, then insert its UUID into
   `dr_admins` (step 8 of `supabase/schema.sql`). Email + password alone is not
   enough — `lib/store-server.js` checks the allow-list for every owner API.
5. Sign in at `/login?next=admin`, review prices, delivery fees and contact
   details in Store admin → Settings before taking orders.

Without step 3 the site still renders, but the API returns HTTP 503 with this
checklist instead of a catalog.

## Branding, themes and currency

Everything visual is editable from **Store admin → Branding** (no redeploy):

| Setting | Stored in | Effect |
| --- | --- | --- |
| Business name, tagline | `dr_store.config.brand_name` / `brand_tagline` | Header, footer, mobile menu, browser tab |
| Logo | `dr_store.config.logo_image` | Upload to the `produce-images` bucket or paste `/images/…` |
| Theme | `dr_store.config.theme` | One of `heritage`, `sage`, `midnight`, `terracotta`, `ocean`, `blush`, `monochrome`, or `custom` |
| Custom colours | `theme_primary`, `theme_accent`, `theme_background` | Hex values; text contrast is corrected automatically |
| Glass effect | `dr_store.config.glass` | Frosted panels/header/drawers, or flat surfaces |

Themes are CSS custom properties applied to `<html>` (`src/lib/theme.ts`), so a
switch re-skins the live site for every visitor immediately. The default logo
lives at `public/images/logo.webp` (`logo-160.webp` is used for the favicon).

**Currency switcher** (`src/lib/currency.ts`): visitors can display prices in
AED, PKR, USD or GBP from the header. Prices, delivery fees and orders are
always stored in AED — the switcher is a display conversion using the static
rates in `CURRENCIES`. Update the PKR rate there when it drifts.

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
