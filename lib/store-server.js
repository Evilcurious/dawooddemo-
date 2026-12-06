import { createHash, randomUUID } from "node:crypto";
import supabase from "../api/db-client.js";
export function cors(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return true;
  }
  return false;
}
export function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}
export function handleError(res, e) {
  console.error("Store request:", e.message);
  return res
    .status(e.status || 500)
    .json({
      error: e.status
        ? e.message
        : "We could not complete that request. Please try again.",
    });
}
export function text(v, max = 400) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}
export function required(v, name, max = 400) {
  const s = text(v, max);
  if (!s) fail(`${name} is required.`);
  return s;
}
export function num(v, min = 0, max = 1000000) {
  if (
    v === null ||
    v === undefined ||
    v === "" ||
    !Number.isFinite(Number(v)) ||
    Number(v) < min ||
    Number(v) > max
  )
    fail("Please check the numeric values.");
  return Number(v);
}
export function result(r) {
  if (r.error) throw r.error;
  return r.data;
}
export function hash(v) {
  return createHash("sha256").update(v).digest("hex");
}
export function cartHash(v) {
  if (!/^[a-f0-9-]{36,80}$/i.test(v || ""))
    fail("Your basket session is missing. Please refresh.", 400);
  return hash(v);
}
export function bearer(req) {
  return (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
}
export async function getUser(req, optional = false) {
  const token = bearer(req);
  if (!token && optional) return null;
  if (!token) fail("Please sign in to continue.", 401);
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user)
    fail("Your session has expired. Please sign in again.", 401);
  return data.user;
}
export async function admin(req) {
  const user = await getUser(req);
  const role = result(
    await supabase
      .from("dr_admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle(),
  );
  if (!role) fail("This area is reserved for the store owner.", 403);
  return user;
}
export function validEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 254;
}
export function phone(v) {
  return text(v, 30).replace(/[^0-9]/g, "");
}
export function mediaUrl(s) {
  if (typeof s !== "string") return "";
  if (s.startsWith("/images/") && !s.includes("..")) return s;
  try {
    const u = new URL(s);
    return u.protocol === "https:" ? s : "";
  } catch {
    return "";
  }
}
export const orderStatuses = [
  "Pending",
  "Confirmed",
  "Packing",
  "Out for delivery",
  "Delivered",
  "Cancelled",
];
export { randomUUID };
