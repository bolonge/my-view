import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProjectCard } from '@/components/ProjectCard';
import type { Project, Category } from '@/lib/schema';

const baseProject: Project = {
  id: 'snake',
  title: 'Snake Game',
  description: 'A classic snake game.',
  categoryId: 'game',
  url: 'https://example.com/snake',
  tags: ['JS', 'Canvas'],
  createdAt: '2026-03-12',
  featured: false,
};

const categories: Category[] = [
  { id: 'game', label: 'Games' },
  { id: 'tool', label: 'Tools' },
];

describe('ProjectCard', () => {
  it('renders title, description, and tags', () => {
    render(<ProjectCard project={baseProject} categories={categories} />);
    expect(screen.getByText('Snake Game')).toBeInTheDocument();
    expect(screen.getByText('A classic snake game.')).toBeInTheDocument();
    expect(screen.getByText('JS')).toBeInTheDocument();
    expect(screen.getByText('Canvas')).toBeInTheDocument();
  });

  it('renders the category label, not the raw id', () => {
    render(<ProjectCard project={baseProject} categories={categories} />);
    expect(screen.getByText(/Games/i)).toBeInTheDocument();
    expect(screen.queryByText(/^game$/)).not.toBeInTheDocument();
  });

  it('formats createdAt as YYYY.MM.DD', () => {
    render(<ProjectCard project={baseProject} categories={categories} />);
    expect(screen.getByText('2026.03.12')).toBeInTheDocument();
  });

  it('renders an external anchor with target="_blank" for https URLs', () => {
    render(<ProjectCard project={baseProject} categories={categories} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', 'https://example.com/snake');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });

  it('renders an internal link (no target=_blank) for path URLs', () => {
    const internal = { ...baseProject, url: '/tools/todo' };
    render(<ProjectCard project={internal} categories={categories} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/tools/todo');
    expect(link).not.toHaveAttribute('target');
  });

  it('falls back to "unknown" category label when categoryId is not in categories', () => {
    const orphan = { ...baseProject, categoryId: 'mystery' };
    render(<ProjectCard project={orphan} categories={categories} />);
    expect(screen.getByText(/mystery/i)).toBeInTheDocument();
  });
});
