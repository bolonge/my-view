import type { Project } from './schema';

export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//.test(url);
}

export function filterByCategory(projects: Project[], categoryId: string): Project[] {
  if (categoryId === 'all') return [...projects];
  return projects.filter((p) => p.categoryId === categoryId);
}

export function sortProjects(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
