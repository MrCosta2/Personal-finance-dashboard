import { describe, it, expect } from "vitest";
import { formatCurrency, formatCompactCurrency } from "@/lib/format";

describe("formatCurrency", () => {
  it("formats positive amounts with the currency symbol", () => {
    expect(formatCurrency(1234.5)).toBe("$1,234.50");
  });

  it("formats negative amounts", () => {
    expect(formatCurrency(-42)).toBe("-$42.00");
  });
});

describe("formatCompactCurrency", () => {
  it("abbreviates thousands", () => {
    expect(formatCompactCurrency(1500)).toBe("$1.5K");
  });
});
