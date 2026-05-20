'use client';

import type { Category } from '@/lib/schema';

type Props = {
  categories: Category[];
  activeId: string;
  onSelect: (id: string) => void;
};

export function CategoryTabs({ categories, activeId, onSelect }: Props) {
  const items: { id: string; label: string }[] = [
    { id: 'all', label: '전체' },
    ...categories.map((c) => ({ id: c.id, label: c.label })),
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={
              active
                ? 'rounded bg-accent px-3 py-1 text-sm font-medium text-white'
                : 'rounded border border-border px-3 py-1 text-sm text-muted hover:border-accent hover:text-[var(--text)]'
            }
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
