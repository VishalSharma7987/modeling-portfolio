// Fixed set of portfolio categories. Not editable from the dashboard since
// changing these would require re-tagging every photo; add a new one here
// if you ever need a 5th category.
export type CategoryId = "editorial" | "commercial" | "runway" | "beauty";

export const categories: { id: CategoryId; label: string }[] = [
  { id: "editorial", label: "Editorial" },
  { id: "commercial", label: "Commercial" },
  { id: "runway", label: "Runway" },
  { id: "beauty", label: "Beauty" },
];
