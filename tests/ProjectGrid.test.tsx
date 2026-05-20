import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProjectGrid } from '@/components/ProjectGrid';
import type { Project, Category } from '@/lib/schema';

const categories: Category[] = [
  { id: 'game', label: 'Games' },
  { id: 'tool', label: 'Tools' },
];

const projects: Project[] = [
  { id: 'a', title: 'Game A', description: '', categoryId: 'game', url: 'https://a.com', tags: [], createdAt: '2026-03-01', featured: false },
  { id: 'b', title: 'Tool B', description: '', categoryId: 'tool', url: 'https://b.com', tags: [], createdAt: '2026-04-01', featured: false },
  { id: 'c', title: 'Game C', description: '', categoryId: 'game', url: 'https://c.com', tags: [], createdAt: '2026-05-01', featured: true  },
];

describe('ProjectGrid', () => {
  it('initially shows all projects with featured first', () => {
    render(<ProjectGrid projects={projects} categories={categories} />);
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual(['Game C', 'Tool B', 'Game A']);
  });

  it('filters to only Games when the Games tab is clicked', async () => {
    const user = userEvent.setup();
    render(<ProjectGrid projects={projects} categories={categories} />);
    await user.click(screen.getByRole('button', { name: 'Games' }));
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual(['Game C', 'Game A']);
  });

  it('shows the empty-state message when category has no projects', async () => {
    const user = userEvent.setup();
    render(<ProjectGrid projects={[projects[0]]} categories={categories} />);
    await user.click(screen.getByRole('button', { name: 'Tools' }));
    expect(screen.getByText(/이 카테고리는 아직 비어있어요/)).toBeInTheDocument();
  });
});
