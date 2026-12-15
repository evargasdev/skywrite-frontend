import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
} from "node:crypto";
import { cookies } from "next/headers";
import { USER_ROLES, type AppSession, type SessionUser } from "./types";

const COOKIE_NAME = "skywrite_session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

function sessionKey(): Buffer {
  const configuredSecret = process.env.SESSION_SECRET;
  const secret =
    configuredSecret ??
    (process.env.NODE_ENV === "production"
      ? ""
      : "skywrite-local-session-secret-change-me");

  if (secret.length < 32) {
    throw new Error("SESSION_SECRET debe tener al menos 32 caracteres.");
  }

  return scryptSync(secret, "skywrite-session-v1", 32);
}

function seal(value: AppSession): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", sessionKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(value), "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return Buffer.concat([iv, authTag, encrypted]).toString("base64url");
}

function isSessionUser(value: unknown): value is SessionUser {
  if (!value || typeof value !== "object") return false;
  const user = value as Record<string, unknown>;
  return (
    typeof user.id === "string" &&
    typeof user.email === "string" &&
    USER_ROLES.includes(user.role as (typeof USER_ROLES)[number])
  );
}

function unseal(value: string): AppSession | null {
  try {
    const sealed = Buffer.from(value, "base64url");
    if (sealed.length < 29) return null;

    const iv = sealed.subarray(0, 12);
    const authTag = sealed.subarray(12, 28);
    const encrypted = sealed.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", sessionKey(), iv);
    decipher.setAuthTag(authTag);
    const plaintext = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]).toString("utf8");
    const session: unknown = JSON.parse(plaintext);

    if (!session || typeof session !== "object") return null;
    const candidate = session as Record<string, unknown>;
    if (
      !isSessionUser(candidate.user) ||
      typeof candidate.accessToken !== "string" ||
      typeof candidate.refreshToken !== "string"
    ) {
      return null;
    }

    return candidate as unknown as AppSession;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<AppSession | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(COOKIE_NAME)?.value;
  return value ? unseal(value) : null;
}

export async function saveSession(session: AppSession): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, seal(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
