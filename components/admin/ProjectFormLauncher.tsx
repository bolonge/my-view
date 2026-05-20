'use client';

import type { Project, Category } from '@/lib/schema';

type Props =
  | { mode: 'create'; categories: Category[] }
  | { mode: 'edit'; project: Project; categories: Category[] };

export function ProjectFormLauncher(props: Props) {
  return (
    <button type="button" disabled className="rounded border border-border px-3 py-1 text-xs text-muted">
      {props.mode === 'create' ? '+ Add (stub)' : 'Edit (stub)'}
    </button>
  );
}
