import { describe, it, expect, beforeAll } from "vitest";
import { encrypt, decrypt } from "@/lib/crypto";

beforeAll(() => {
  // A deterministic 32-byte hex key for the test run.
  process.env.APP_ENCRYPTION_KEY = "a".repeat(64);
});

describe("crypto", () => {
  it("round-trips a secret", () => {
    const secret = "access-sandbox-abc123";
    expect(decrypt(encrypt(secret))).toBe(secret);
  });

  it("produces a different ciphertext each time (random IV)", () => {
    expect(encrypt("same")).not.toBe(encrypt("same"));
  });

  it("rejects a tampered payload", () => {
    const encrypted = encrypt("secret");
    const tampered = encrypted.slice(0, -4) + "0000";
    expect(() => decrypt(tampered)).toThrow();
  });
});
