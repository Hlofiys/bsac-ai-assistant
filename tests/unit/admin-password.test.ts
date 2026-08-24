import { afterEach, describe, expect, it } from "vitest";
import {
  isAdminPasswordConfigured,
  verifyAdminPassword,
} from "@/lib/knowledge/admin-password";

afterEach(() => {
  delete process.env.ADMIN_PASSWORD;
});

describe("admin-password", () => {
  it("accepts the configured password and rejects a wrong one", () => {
    process.env.ADMIN_PASSWORD = "correct-horse-battery";
    expect(isAdminPasswordConfigured()).toBe(true);
    expect(verifyAdminPassword("correct-horse-battery")).toBe(true);
    expect(verifyAdminPassword("wrong-password")).toBe(false);
  });

  it("treats a short or missing password as disabled", () => {
    process.env.ADMIN_PASSWORD = "short";
    expect(isAdminPasswordConfigured()).toBe(false);
    expect(verifyAdminPassword("short")).toBe(false);
    delete process.env.ADMIN_PASSWORD;
    expect(verifyAdminPassword("anything")).toBe(false);
  });
});
