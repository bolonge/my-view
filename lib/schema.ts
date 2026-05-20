import { z } from 'zod';

export const CategorySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'id must be lowercase letters, digits, and dashes'),
  label: z.string().min(1),
});
export type Category = z.infer<typeof CategorySchema>;

export const ProjectSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'id must be lowercase letters, digits, and dashes'),
  title: z.string().min(1),
  description: z.string(),
  categoryId: z.string().min(1),
  url: z.string().refine(
    (v) => /^https?:\/\//.test(v) || v.startsWith('/'),
    { message: 'Must be an absolute URL (https://...) or a site-internal path (/...)' },
  ),
  thumbnail: z.string().optional(),
  tags: z.array(z.string()).default([]),
  createdAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'createdAt must be YYYY-MM-DD'),
  featured: z.boolean().default(false),
});
export type Project = z.infer<typeof ProjectSchema>;

export const ProjectsDataSchema = z.object({
  categories: z.array(CategorySchema),
  projects: z.array(ProjectSchema),
}).refine(
  (data) => data.projects.every((p) =>
    data.categories.some((c) => c.id === p.categoryId),
  ),
  { message: 'Project references unknown categoryId' },
);
export type ProjectsData = z.infer<typeof ProjectsDataSchema>;
