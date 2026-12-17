import "server-only";

import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";

const scryptAsync = promisify(scrypt);
const cookieName = "cas_session";
const sessionDays = 30;

export type SessionUser = { id: string; email: string };

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = (await scryptAsync(password, salt, 32)) as Buffer;
  return `scrypt$${salt}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, salt, hex] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hex) return false;
  const actual = (await scryptAsync(password, salt, 32)) as Buffer;
  const expected = Buffer.from(hex, "hex");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 120;
}

export async function createUser(email: string, password: string) {
  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);
  await sql(
    "insert into users (id, email, password_hash) values ($1, $2, $3)",
    [id, email, passwordHash],
  );
  return { id, email };
}

export async function findUserByEmail(email: string) {
  const rows = await sql<{ id: string; email: string; password_hash: string }>(
    "select id, email, password_hash from users where email = $1",
    [email],
  );
  return rows[0] ?? null;
}

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const expires = new Date(Date.now() + sessionDays * 24 * 60 * 60 * 1000);
  await sql("insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)", [
    tokenHash,
    userId,
    expires.toISOString(),
  ]);
  const jar = await cookies();
  jar.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionDays * 24 * 60 * 60,
  });
}

export async function clearSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) {
    await sql("delete from sessions where token_hash = $1", [hashToken(token)]);
  }
  jar.set(cookieName, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const jar = await cookies();
    const token = jar.get(cookieName)?.value;
    if (!token) return null;
    const rows = await sql<SessionUser>(
      `select users.id, users.email
       from sessions
       join users on users.id = sessions.user_id
       where sessions.token_hash = $1 and sessions.expires_at > now()`,
      [hashToken(token)],
    );
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
