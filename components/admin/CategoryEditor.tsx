'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Category } from '@/lib/schema';

type Props = { categories: Category[] };

export function CategoryEditor({ categories }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [newId, setNewId] = useState('');
  const [newLabel, setNewLabel] = useState('');

  async function handleAdd() {
    setError(null);
    const res = await fetch('/admin/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: newId, label: newLabel }),
    });
    if (!res.ok) {
      setError((await res.json()).error?.toString() ?? 'Failed');
      return;
    }
    setNewId('');
    setNewLabel('');
    router.refresh();
  }

  async function handleDelete(id: string) {
    setError(null);
    if (!confirm(`Delete category "${id}"?`)) return;
    const res = await fetch(`/admin/api/categories/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      setError((await res.json()).error?.toString() ?? 'Failed');
      return;
    }
    router.refresh();
  }

  async function handleRename(id: string, label: string) {
    setError(null);
    const res = await fetch(`/admin/api/categories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, label }),
    });
    if (!res.ok) {
      setError((await res.json()).error?.toString() ?? 'Failed');
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <ul className="divide-y divide-border rounded border border-border">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center gap-3 px-3 py-2">
            <code className="text-xs text-muted">{c.id}</code>
            <input
              defaultValue={c.label}
              onBlur={(e) => {
                if (e.target.value !== c.label) handleRename(c.id, e.target.value);
              }}
              className="flex-1 rounded border border-border bg-white px-2 py-1 text-sm"
            />
            <button
              type="button"
              onClick={() => handleDelete(c.id)}
              className="text-xs text-red-700 hover:underline"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <input
          placeholder="id (e.g. game)"
          value={newId}
          onChange={(e) => setNewId(e.target.value)}
          className="rounded border border-border bg-white px-2 py-1 text-sm"
        />
        <input
          placeholder="label (e.g. Games)"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          className="rounded border border-border bg-white px-2 py-1 text-sm"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="rounded bg-accent px-3 py-1 text-sm text-white"
        >
          Add
        </button>
      </div>
    </div>
  );
}
