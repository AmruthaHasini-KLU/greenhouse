"use client";

interface CategoryBreakdownProps {
  composition: {
    transport: number;
    food: number;
    energy: number;
    shopping: number;
  };
}

const CATEGORIES: { key: keyof CategoryBreakdownProps["composition"]; label: string; icon: string }[] = [
  { key: "transport", label: "Transport", icon: "🚗" },
  { key: "food", label: "Food", icon: "🍽" },
  { key: "energy", label: "Home energy", icon: "⚡" },
  { key: "shopping", label: "Shopping", icon: "🛍" }
];

export default function CategoryBreakdown({ composition }: CategoryBreakdownProps) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {CATEGORIES.map((c) => (
        <div key={c.key} className="rounded-lg bg-white px-3 py-3 text-center">
          <dt className="text-xs text-muted">
            <span aria-hidden="true">{c.icon} </span>
            {c.label}
          </dt>
          <dd className="mt-1 text-lg font-semibold text-ink">
            {composition[c.key].toFixed(1)}
            <span className="ml-1 text-xs font-normal text-muted">kg</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
