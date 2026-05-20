import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { POST } from '@/app/admin/api/categories/route';
import { PUT, DELETE } from '@/app/admin/api/categories/[id]/route';
import type { ProjectsData } from '@/lib/schema';

const tmpFile = path.join(process.cwd(), `tmp-api-categories-${Date.now()}.json`);

const seed: ProjectsData = {
  categories: [{ id: 'game', label: 'Games' }],
  projects: [{
    id: 'a', title: 'A', description: '', categoryId: 'game',
    url: 'https://a.com', tags: [], createdAt: '2026-01-01', featured: false,
  }],
};

beforeEach(async () => {
  await fs.writeFile(tmpFile, JSON.stringify(seed, null, 2), 'utf8');
  process.env.BOLONG_DATA_PATH = tmpFile;
});

afterEach(async () => {
  await fs.unlink(tmpFile).catch(() => {});
  delete process.env.BOLONG_DATA_PATH;
});

async function readFile(): Promise<ProjectsData> {
  return JSON.parse(await fs.readFile(tmpFile, 'utf8'));
}

describe('POST /admin/api/categories', () => {
  it('appends a new category', async () => {
    const req = new Request('http://localhost/admin/api/categories', {
      method: 'POST',
      body: JSON.stringify({ id: 'tool', label: 'Tools' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
    const data = await readFile();
    expect(data.categories.map((c) => c.id)).toEqual(['game', 'tool']);
  });

  it('rejects duplicate category id with 409', async () => {
    const req = new Request('http://localhost/admin/api/categories', {
      method: 'POST',
      body: JSON.stringify({ id: 'game', label: 'Games2' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(409);
  });
});

describe('PUT /admin/api/categories/[id]', () => {
  it('renames the label', async () => {
    const req = new Request('http://localhost/admin/api/categories/game', {
      method: 'PUT',
      body: JSON.stringify({ id: 'game', label: 'Games (Updated)' }),
    });
    const res = await PUT(req, { params: Promise.resolve({ id: 'game' }) });
    expect(res.status).toBe(200);
    const data = await readFile();
    expect(data.categories[0].label).toBe('Games (Updated)');
  });
});

describe('DELETE /admin/api/categories/[id]', () => {
  it('returns 409 when the category still has projects', async () => {
    const req = new Request('http://localhost/admin/api/categories/game', { method: 'DELETE' });
    const res = await DELETE(req, { params: Promise.resolve({ id: 'game' }) });
    expect(res.status).toBe(409);
  });

  it('deletes an empty category', async () => {
    const empty: ProjectsData = { categories: [{ id: 'game', label: 'Games' }], projects: [] };
    await fs.writeFile(tmpFile, JSON.stringify(empty, null, 2));
    const req = new Request('http://localhost/admin/api/categories/game', { method: 'DELETE' });
    const res = await DELETE(req, { params: Promise.resolve({ id: 'game' }) });
    expect(res.status).toBe(200);
  });
});
