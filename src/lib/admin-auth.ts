import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "nmw_editor";
const lifetime = 8 * 60 * 60;

function accessKey() {
  const value = process.env.NMW_ADMIN_ACCESS_KEY;
  return /^[a-f0-9]{64}$/.test(value ?? "") ? value : undefined;
}

export function adminConfigured() {
  return Boolean(accessKey());
}

function hash(value: string) {
  return createHash("sha256").update(value).digest();
}

function signature(key: string, expiration: string) {
  return createHmac("sha256", key)
    .update("nmw-editor-session:" + expiration)
    .digest("hex");
}

export async function startAdminSession(input: unknown) {
  const key = accessKey();
  if (
    !key ||
    typeof input !== "string" ||
    input.length !== 64 ||
    !timingSafeEqual(hash(input), hash(key))
  )
    return false;

  const expiration = String(Math.floor(Date.now() / 1000) + lifetime);
  (await cookies()).set(cookieName, expiration + "." + signature(key, expiration), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.VERCEL === "1" || process.env.NMW_ADMIN_HTTPS === "1",
    path: "/admin",
    maxAge: lifetime,
  });
  return true;
}

export async function isAdmin() {
  const key = accessKey();
  const token = (await cookies()).get(cookieName)?.value;
  if (!key || !token || !/^\d{10}\.[a-f0-9]{64}$/.test(token)) return false;
  const [expiration, proof] = token.split(".");
  return (
    Number(expiration) > Date.now() / 1000 &&
    timingSafeEqual(hash(proof), hash(signature(key, expiration)))
  );
}

export async function endAdminSession() {
  (await cookies()).set(cookieName, "", {
    path: "/admin",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.VERCEL === "1" || process.env.NMW_ADMIN_HTTPS === "1",
    maxAge: 0,
  });
}
