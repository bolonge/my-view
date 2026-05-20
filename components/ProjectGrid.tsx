'use client';

import { useMemo, useState } from 'react';
import type { Project, Category } from '@/lib/schema';
import { filterByCategory, sortProjects } from '@/lib/projects';
import { CategoryTabs } from './CategoryTabs';
import { ProjectCard } from './ProjectCard';

type Props = {
  projects: Project[];
  categories: Category[];
};

export function ProjectGrid({ projects, categories }: Props) {
  const [activeId, setActiveId] = useState('all');

  const visible = useMemo(
    () => sortProjects(filterByCategory(projects, activeId)),
    [projects, activeId],
  );

  return (
    <div className="flex flex-col gap-6">
      <CategoryTabs categories={categories} activeId={activeId} onSelect={setActiveId} />
      {visible.length === 0 ? (
        <p className="rounded border border-dashed border-border p-12 text-center text-sm text-muted">
          이 카테고리는 아직 비어있어요
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => (
            <ProjectCard key={project.id} project={project} categories={categories} />
          ))}
        </div>
      )}
    </div>
  );
}
