import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { POST } from '@/app/admin/api/projects/route';
import { PUT, DELETE } from '@/app/admin/api/projects/[id]/route';
import type { ProjectsData } from '@/lib/schema';

const tmpFile = path.join(process.cwd(), `tmp-api-projects-${Date.now()}.json`);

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

describe('POST /admin/api/projects', () => {
  it('appends a new project', async () => {
    const req = new Request('http://localhost/admin/api/projects', {
      method: 'POST',
      body: JSON.stringify({
        id: 'b', title: 'B', description: '', categoryId: 'game',
        url: 'https://b.com', tags: [], createdAt: '2026-02-01', featured: false,
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
    const data = await readFile();
    expect(data.projects.map((p) => p.id)).toEqual(['a', 'b']);
  });

  it('rejects duplicate ids with 409', async () => {
    const req = new Request('http://localhost/admin/api/projects', {
      method: 'POST',
      body: JSON.stringify(seed.projects[0]),
    });
    const res = await POST(req);
    expect(res.status).toBe(409);
  });

  it('rejects invalid payload with 400', async () => {
    const req = new Request('http://localhost/admin/api/projects', {
      method: 'POST',
      body: JSON.stringify({ id: '!bad' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});

describe('PUT /admin/api/projects/[id]', () => {
  it('updates an existing project', async () => {
    const updated = { ...seed.projects[0], title: 'A renamed' };
    const req = new Request(`http://localhost/admin/api/projects/a`, {
      method: 'PUT',
      body: JSON.stringify(updated),
    });
    const res = await PUT(req, { params: Promise.resolve({ id: 'a' }) });
    expect(res.status).toBe(200);
    const data = await readFile();
    expect(data.projects[0].title).toBe('A renamed');
  });

  it('returns 404 for unknown id', async () => {
    const req = new Request('http://localhost/admin/api/projects/zzz', {
      method: 'PUT',
      body: JSON.stringify({ ...seed.projects[0], id: 'zzz' }),
    });
    const res = await PUT(req, { params: Promise.resolve({ id: 'zzz' }) });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /admin/api/projects/[id]', () => {
  it('removes an existing project', async () => {
    const req = new Request('http://localhost/admin/api/projects/a', { method: 'DELETE' });
    const res = await DELETE(req, { params: Promise.resolve({ id: 'a' }) });
    expect(res.status).toBe(200);
    const data = await readFile();
    expect(data.projects).toEqual([]);
  });

  it('returns 404 for unknown id', async () => {
    const req = new Request('http://localhost/admin/api/projects/zzz', { method: 'DELETE' });
    const res = await DELETE(req, { params: Promise.resolve({ id: 'zzz' }) });
    expect(res.status).toBe(404);
  });
});
