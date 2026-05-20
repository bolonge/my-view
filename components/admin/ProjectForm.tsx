'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Project, Category } from '@/lib/schema';
import { slugify } from '@/lib/projects';

type Mode = 'create' | 'edit';

type Props = {
  mode: Mode;
  initial?: Project;
  categories: Category[];
  onClose: () => void;
};

export function ProjectForm({ mode, initial, categories, onClose }: Props) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);

  const [id, setId] = useState(initial?.id ?? '');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0]?.id ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [tags, setTags] = useState(initial?.tags.join(', ') ?? '');
  const [createdAt, setCreatedAt] = useState(initial?.createdAt ?? today);
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [thumbnail, setThumbnail] = useState(initial?.thumbnail ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function onTitleBlur() {
    if (mode === 'create' && !id) setId(slugify(title));
  }

  async function uploadIfNeeded(projectId: string): Promise<string | undefined> {
    if (!file) return thumbnail || undefined;
    const form = new FormData();
    form.append('projectId', projectId);
    form.append('file', file);
    const res = await fetch('/admin/api/upload', { method: 'POST', body: form });
    if (!res.ok) throw new Error((await res.json()).error?.toString() ?? 'Upload failed');
    return (await res.json()).path as string;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const finalId = mode === 'create' ? id || slugify(title) : id;
      const uploadedPath = await uploadIfNeeded(finalId);
      const payload = {
        id: finalId,
        title,
        description,
        categoryId,
        url,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        createdAt,
        featured,
        ...(uploadedPath ? { thumbnail: uploadedPath } : {}),
      };
      const res = await fetch(
        mode === 'create' ? '/admin/api/projects' : `/admin/api/projects/${finalId}`,
        {
          method: mode === 'create' ? 'POST' : 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) throw new Error((await res.json()).error?.toString() ?? 'Save failed');
      router.refresh();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (mode !== 'edit' || !initial) return;
    if (!confirm(`Delete project "${initial.title}"?`)) return;
    setError(null);
    setSaving(true);
    try {
      const res = await fetch(`/admin/api/projects/${initial.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error((await res.json()).error?.toString() ?? 'Delete failed');
      router.refresh();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 rounded border border-border bg-white p-4">
      {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <label className="flex flex-col gap-1 text-sm">
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={onTitleBlur}
          required
          className="rounded border border-border px-2 py-1"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        ID (slug)
        <input
          value={id}
          onChange={(e) => setId(e.target.value)}
          disabled={mode === 'edit'}
          required
          className="rounded border border-border px-2 py-1 font-mono"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="rounded border border-border px-2 py-1"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Category
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded border border-border px-2 py-1"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label} ({c.id})
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        URL (외부 https://... 또는 내부 /...)
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          className="rounded border border-border px-2 py-1"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Tags (comma-separated)
        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          className="rounded border border-border px-2 py-1"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Created at
        <input
          type="date"
          value={createdAt}
          onChange={(e) => setCreatedAt(e.target.value)}
          className="rounded border border-border px-2 py-1"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Thumbnail path (선택사항)
        <input
          value={thumbnail}
          onChange={(e) => setThumbnail(e.target.value)}
          placeholder="/thumbnails/foo.png or https://..."
          className="rounded border border-border px-2 py-1"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Or upload thumbnail
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={featured}
          onChange={(e) => setFeatured(e.target.checked)}
        />
        Featured
      </label>

      <div className="flex justify-between gap-2 pt-2">
        {mode === 'edit' ? (
          <button
            type="button"
            onClick={onDelete}
            className="rounded border border-red-300 px-3 py-1 text-sm text-red-700"
          >
            Delete
          </button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-border px-3 py-1 text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-accent px-3 py-1 text-sm text-white"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </form>
  );
}
