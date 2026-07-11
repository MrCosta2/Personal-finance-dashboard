import { describe, it, expect } from "vitest";
import { foldCategorySlices, type Slice } from "@/lib/analytics";

const slice = (name: string, total: number): Slice => ({ name, color: "#000", total });

describe("foldCategorySlices", () => {
  it("sorts slices from high to low", () => {
    const result = foldCategorySlices([slice("a", 10), slice("b", 30), slice("c", 20)], 8, "#ccc");
    expect(result.map((s) => s.name)).toEqual(["b", "c", "a"]);
  });

  it("returns all slices when within the max", () => {
    const input = [slice("a", 3), slice("b", 2)];
    expect(foldCategorySlices(input, 8, "#ccc")).toHaveLength(2);
  });

  it("folds the tail beyond max into a single Other slice", () => {
    const input = [slice("a", 5), slice("b", 4), slice("c", 3), slice("d", 2), slice("e", 1)];
    const result = foldCategorySlices(input, 3, "#ccc");
    expect(result).toHaveLength(4);
    const other = result.at(-1);
    expect(other?.name).toBe("Other");
    expect(other?.total).toBe(3); // d(2) + e(1)
    expect(other?.color).toBe("#ccc");
  });

  it("does not mutate the input array", () => {
    const input = [slice("a", 1), slice("b", 2)];
    foldCategorySlices(input, 8, "#ccc");
    expect(input.map((s) => s.name)).toEqual(["a", "b"]);
  });
});
