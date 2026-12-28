import crypto from "node:crypto";

export const SESSION_COOKIE = "admin_session";

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "changeme";
}

function expectedToken(): string {
  return crypto.createHmac("sha256", adminPassword()).update("admin-session").digest("hex");
}

export function checkPassword(password: string): boolean {
  const a = Buffer.from(password);
  const b = Buffer.from(adminPassword());
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function sessionToken(): string {
  return expectedToken();
}

export function isValidSession(token: string | undefined | null): boolean {
  if (!token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expectedToken());
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
