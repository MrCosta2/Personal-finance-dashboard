// Pure analytics helpers, free of database imports for unit testing.

export interface Slice {
  name: string;
  color: string;
  total: number;
}

// Sorts slices high→low and folds everything past `max` into a single "Other"
// slice, so charts never invent colors for a long tail. Returns a new array.
export function foldCategorySlices(
  slices: Slice[],
  max: number,
  otherColor: string,
): Slice[] {
  const sorted = [...slices].sort((a, b) => b.total - a.total);
  if (sorted.length <= max) return sorted;

  const top = sorted.slice(0, max);
  const otherTotal = sorted.slice(max).reduce((sum, slice) => sum + slice.total, 0);
  return [...top, { name: "Other", color: otherColor, total: otherTotal }];
}
