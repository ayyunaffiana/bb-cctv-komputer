import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "bb_admin";
const password = () => process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === "production" ? null : "admin123");
export const adminDisabled = () => !password();
export const usingDefaultPassword = () => !process.env.ADMIN_PASSWORD;

export const tokenFor = pw => crypto.createHmac("sha256", pw).update("bb-cctv-admin").digest("hex");

export function checkPassword(pw) {
  if (!password()) return false;
  const a = Buffer.from(tokenFor(String(pw || ""))), b = Buffer.from(tokenFor(password()));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function isAdmin() {
  const c = (await cookies()).get(COOKIE)?.value;
  return !!c && !!password() && c === tokenFor(password());
}
