import { useEffect, useState } from "react";

/**
 * Currency display layer.
 *
 * Every price in the database is stored in AED (the store's base currency —
 * all totals, delivery fees and order records stay in AED server-side). The
 * switcher only changes how a price is *rendered*; it never changes what is
 * charged or what is written to an order.
 */

export type CurrencyCode = "AED" | "PKR" | "USD" | "GBP";

export type Currency = {
  code: CurrencyCode;
  symbol: string;
  label: string;
  /** How many units of this currency one AED buys. */
  rate: number;
  /** Decimal places to show. */
  decimals: 0 | 2;
};

/**
 * Indicative rates. Update `rate` values here when the pegs move; PKR floats,
 * so review it regularly. A live FX feed is deliberately not used because it
 * would add a third-party dependency and can fail silently at checkout.
 */
export const CURRENCIES: Currency[] = [
  { code: "AED", symbol: "AED", label: "UAE Dirham", rate: 1, decimals: 2 },
  { code: "PKR", symbol: "Rs", label: "Pakistani Rupee", rate: 76.5, decimals: 0 },
  { code: "USD", symbol: "$", label: "US Dollar", rate: 0.2723, decimals: 2 },
  { code: "GBP", symbol: "£", label: "British Pound", rate: 0.2041, decimals: 2 },
];

const DEFAULT_CURRENCY: CurrencyCode = "AED";
const STORAGE_KEY = "dijla-currency";

export function getCurrency(code: CurrencyCode | string | undefined): Currency {
  return (
    CURRENCIES.find((c) => c.code === code) ||
    CURRENCIES.find((c) => c.code === DEFAULT_CURRENCY)!
  );
}

/** Format an AED amount in the visitor's selected currency. */
export function formatMoney(value: number, code: CurrencyCode | string): string {
  const currency = getCurrency(code);
  const amount = Number(value) * currency.rate;
  const rounded = Number(amount.toFixed(currency.decimals));
  const formatted = rounded.toLocaleString("en-US", {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals,
  });
  return currency.code === "AED"
    ? `AED ${formatted}`
    : `${currency.symbol} ${formatted}`;
}

function readStored(): CurrencyCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (CURRENCIES.some((c) => c.code === saved)) return saved as CurrencyCode;
  } catch {
    /* storage can be blocked; fall back to AED */
  }
  return DEFAULT_CURRENCY;
}

let current: CurrencyCode = readStored();
const listeners = new Set<(c: CurrencyCode) => void>();

export function setCurrency(code: CurrencyCode) {
  current = code;
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    /* ignore */
  }
  listeners.forEach((fn) => fn(code));
}

/** Global price formatter — re-renders through useCurrency(). */
export function money(value: number): string {
  return formatMoney(Number(value) || 0, current);
}

export function useCurrency() {
  const [code, setLocal] = useState<CurrencyCode>(current);
  useEffect(() => {
    const fn = (next: CurrencyCode) => setLocal(next);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return {
    code,
    currency: getCurrency(code),
    currencies: CURRENCIES,
    setCurrency,
    format: (value: number) => formatMoney(value, code),
  };
}
