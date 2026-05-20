import { describe, it, expect } from 'vitest';
import {
  filterByCategory,
  sortProjects,
  slugify,
  isExternalUrl,
} from '@/lib/projects';
import type { Project } from '@/lib/schema';

const make = (overrides: Partial<Project> = {}): Project => ({
  id: 'p',
  title: 'P',
  description: '',
  categoryId: 'game',
  url: 'https://example.com',
  tags: [],
  createdAt: '2026-01-01',
  featured: false,
  ...overrides,
});

describe('filterByCategory', () => {
  const projects = [
    make({ id: 'a', categoryId: 'game' }),
    make({ id: 'b', categoryId: 'tool' }),
    make({ id: 'c', categoryId: 'game' }),
  ];

  it('returns all projects when categoryId is "all"', () => {
    expect(filterByCategory(projects, 'all').map((p) => p.id)).toEqual(['a', 'b', 'c']);
  });

  it('returns projects matching categoryId', () => {
    expect(filterByCategory(projects, 'game').map((p) => p.id)).toEqual(['a', 'c']);
  });

  it('returns empty array for unknown category', () => {
    expect(filterByCategory(projects, 'unknown')).toEqual([]);
  });
});

describe('sortProjects', () => {
  it('puts featured projects before non-featured', () => {
    const projects = [
      make({ id: 'a', featured: false, createdAt: '2026-05-01' }),
      make({ id: 'b', featured: true,  createdAt: '2026-01-01' }),
    ];
    expect(sortProjects(projects).map((p) => p.id)).toEqual(['b', 'a']);
  });

  it('within the same featured bucket, sorts by createdAt descending', () => {
    const projects = [
      make({ id: 'a', featured: false, createdAt: '2026-01-01' }),
      make({ id: 'b', featured: false, createdAt: '2026-05-01' }),
      make({ id: 'c', featured: false, createdAt: '2026-03-01' }),
    ];
    expect(sortProjects(projects).map((p) => p.id)).toEqual(['b', 'c', 'a']);
  });

  it('does not mutate the input array', () => {
    const projects = [make({ id: 'a', createdAt: '2026-01-01' }), make({ id: 'b', createdAt: '2026-02-01' })];
    const copy = [...projects];
    sortProjects(projects);
    expect(projects.map((p) => p.id)).toEqual(copy.map((p) => p.id));
  });
});

describe('slugify', () => {
  it('lowercases and replaces spaces with dashes', () => {
    expect(slugify('Snake Game')).toBe('snake-game');
  });

  it('strips non-alphanumeric characters', () => {
    expect(slugify('Hello, World!')).toBe('hello-world');
  });

  it('collapses multiple dashes', () => {
    expect(slugify('foo --- bar')).toBe('foo-bar');
  });

  it('trims leading and trailing dashes', () => {
    expect(slugify('  hi  ')).toBe('hi');
  });

  it('handles Korean characters by stripping them', () => {
    expect(slugify('스네이크 game')).toBe('game');
  });
});

describe('isExternalUrl', () => {
  it('returns true for https URLs', () => {
    expect(isExternalUrl('https://example.com')).toBe(true);
  });

  it('returns true for http URLs', () => {
    expect(isExternalUrl('http://example.com')).toBe(true);
  });

  it('returns false for internal paths', () => {
    expect(isExternalUrl('/tools/todo')).toBe(false);
  });
});
