'use client';

import { useState } from 'react';
import type { Project, Category } from '@/lib/schema';
import { ProjectForm } from './ProjectForm';

type Props =
  | { mode: 'create'; categories: Category[] }
  | { mode: 'edit'; project: Project; categories: Category[] };

export function ProjectFormLauncher(props: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          props.mode === 'create'
            ? 'rounded bg-accent px-3 py-1 text-sm text-white'
            : 'rounded border border-border px-3 py-1 text-xs text-muted hover:border-accent'
        }
      >
        {props.mode === 'create' ? '+ Add project' : 'Edit'}
      </button>
      {open && (
        <div className="fixed inset-0 z-10 flex items-start justify-center overflow-y-auto bg-black/30 p-8">
          <div className="w-full max-w-xl">
            <ProjectForm
              mode={props.mode}
              initial={props.mode === 'edit' ? props.project : undefined}
              categories={props.categories}
              onClose={() => setOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
