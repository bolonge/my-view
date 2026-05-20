import { describe, it, expect } from 'vitest';
import { ProjectSchema, CategorySchema, ProjectsDataSchema } from '@/lib/schema';

describe('CategorySchema', () => {
  it('accepts valid category', () => {
    const result = CategorySchema.safeParse({ id: 'game', label: 'Games' });
    expect(result.success).toBe(true);
  });

  it('rejects empty id', () => {
    const result = CategorySchema.safeParse({ id: '', label: 'Games' });
    expect(result.success).toBe(false);
  });

  it('rejects ids with uppercase or spaces (slug only)', () => {
    expect(CategorySchema.safeParse({ id: 'Game', label: 'x' }).success).toBe(false);
    expect(CategorySchema.safeParse({ id: 'foo bar', label: 'x' }).success).toBe(false);
  });
});

describe('ProjectSchema', () => {
  const valid = {
    id: 'snake-2026',
    title: 'Snake',
    description: 'A snake game',
    categoryId: 'game',
    url: 'https://example.com/snake',
    tags: ['JS'],
    createdAt: '2026-03-12',
    featured: false,
  };

  it('accepts a valid external project', () => {
    expect(ProjectSchema.safeParse(valid).success).toBe(true);
  });

  it('accepts an internal path url', () => {
    expect(ProjectSchema.safeParse({ ...valid, url: '/tools/todo' }).success).toBe(true);
  });

  it('rejects relative non-slash url', () => {
    expect(ProjectSchema.safeParse({ ...valid, url: 'example.com' }).success).toBe(false);
  });

  it('rejects invalid id slug', () => {
    expect(ProjectSchema.safeParse({ ...valid, id: 'Snake 2026!' }).success).toBe(false);
  });

  it('rejects bad date format', () => {
    expect(ProjectSchema.safeParse({ ...valid, createdAt: '2026/03/12' }).success).toBe(false);
  });

  it('defaults tags to [] and featured to false', () => {
    const { id, title, description, categoryId, url, createdAt } = valid;
    const result = ProjectSchema.parse({ id, title, description, categoryId, url, createdAt });
    expect(result.tags).toEqual([]);
    expect(result.featured).toBe(false);
  });
});

describe('ProjectsDataSchema', () => {
  it('rejects a project that references an unknown categoryId', () => {
    const data = {
      categories: [{ id: 'game', label: 'Games' }],
      projects: [{
        id: 'x', title: 'X', description: '', categoryId: 'unknown',
        url: 'https://x.com', createdAt: '2026-01-01',
      }],
    };
    expect(ProjectsDataSchema.safeParse(data).success).toBe(false);
  });

  it('accepts data where every project has a valid categoryId', () => {
    const data = {
      categories: [{ id: 'game', label: 'Games' }],
      projects: [{
        id: 'x', title: 'X', description: '', categoryId: 'game',
        url: 'https://x.com', createdAt: '2026-01-01',
      }],
    };
    expect(ProjectsDataSchema.safeParse(data).success).toBe(true);
  });
});
