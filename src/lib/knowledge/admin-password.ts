import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";

export const ADMIN_PASSWORD_MIN_LENGTH = 8;
export const ADMIN_PASSWORD_CONFIGURATION_MESSAGE =
  "Knowledge-base administration is disabled. Set ADMIN_PASSWORD to a value of at least 8 characters and restart the server.";

function configuredPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "";
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function isAdminPasswordConfigured(): boolean {
  return configuredPassword().length >= ADMIN_PASSWORD_MIN_LENGTH;
}

/** Compare fixed-length SHA-256 digests so the password itself is never compared directly. */
export function verifyAdminPassword(candidate: unknown): boolean {
  const expected = digest(
    isAdminPasswordConfigured()
      ? configuredPassword()
      : "admin-password-not-configured",
  );
  const supplied = digest(typeof candidate === "string" ? candidate : "");
  return timingSafeEqual(expected, supplied) && isAdminPasswordConfigured();
}

export function getAdminPasswordConfigurationMessage(): string {
  return ADMIN_PASSWORD_CONFIGURATION_MESSAGE;
}
