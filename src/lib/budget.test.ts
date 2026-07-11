import { describe, it, expect } from "vitest";
import { computeBudgetProgress } from "@/lib/budget";

describe("computeBudgetProgress", () => {
  it("computes remaining and percent under budget", () => {
    expect(computeBudgetProgress(200, 50)).toEqual({
      remaining: 150,
      percent: 25,
      isOver: false,
    });
  });

  it("flags over budget and a negative remaining", () => {
    const result = computeBudgetProgress(100, 130);
    expect(result.isOver).toBe(true);
    expect(result.remaining).toBe(-30);
    expect(result.percent).toBe(130);
  });

  it("treats spending exactly at the limit as not over", () => {
    expect(computeBudgetProgress(100, 100).isOver).toBe(false);
  });

  it("avoids dividing by zero when the limit is zero", () => {
    expect(computeBudgetProgress(0, 40).percent).toBe(0);
  });
});
