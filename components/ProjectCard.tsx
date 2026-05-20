import Link from 'next/link';
import type { Project, Category } from '@/lib/schema';
import { isExternalUrl } from '@/lib/projects';

type Props = {
  project: Project;
  categories: Category[];
};

function formatDate(iso: string): string {
  return iso.replaceAll('-', '.');
}

function getCategoryLabel(categories: Category[], id: string): string {
  return categories.find((c) => c.id === id)?.label ?? id;
}

export function ProjectCard({ project, categories }: Props) {
  const external = isExternalUrl(project.url);
  const categoryLabel = getCategoryLabel(categories, project.categoryId);

  const inner = (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-white transition hover:-translate-y-0.5 hover:border-accent">
      <div className="relative aspect-video bg-card">
        {project.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.thumbnail}
            alt={project.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-3xl font-bold text-white"
            style={{ background: 'var(--accent)' }}
          >
            {project.title.slice(0, 1)}
          </div>
        )}
        {external && (
          <span
            aria-hidden
            className="absolute right-2 top-2 rounded bg-black/40 px-1.5 py-0.5 text-xs text-white"
          >
            ↗
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="rounded bg-accent px-2 py-0.5 font-medium text-white">{categoryLabel}</span>
          <time className="text-muted">{formatDate(project.createdAt)}</time>
        </div>
        <h3 className="text-base font-semibold">{project.title}</h3>
        <p className="line-clamp-2 text-sm text-muted">{project.description}</p>
        {project.tags.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {project.tags.map((tag) => (
              <span key={tag} className="rounded bg-card px-2 py-0.5 text-xs text-muted">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );

  return external ? (
    <a href={project.url} target="_blank" rel="noopener noreferrer" className="block h-full">
      {inner}
    </a>
  ) : (
    <Link href={project.url} className="block h-full">
      {inner}
    </Link>
  );
}
