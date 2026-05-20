import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { readData, writeData, getDataPath } from '@/lib/projects-io';
import type { ProjectsData } from '@/lib/schema';

const tmpFile = path.join(process.cwd(), `tmp-projects-${Date.now()}.json`);

const sample: ProjectsData = {
  categories: [{ id: 'game', label: 'Games' }],
  projects: [{
    id: 'a', title: 'A', description: '', categoryId: 'game',
    url: 'https://a.com', tags: [], createdAt: '2026-01-01', featured: false,
  }],
};

beforeEach(async () => {
  await fs.writeFile(tmpFile, JSON.stringify(sample, null, 2), 'utf8');
});

afterEach(async () => {
  await fs.unlink(tmpFile).catch(() => {});
  delete process.env.BOLONG_DATA_PATH;
});

describe('getDataPath', () => {
  it('returns the env override when set', () => {
    process.env.BOLONG_DATA_PATH = '/tmp/x.json';
    expect(getDataPath()).toBe('/tmp/x.json');
  });

  it('falls back to the default project location', () => {
    expect(getDataPath()).toBe(path.join(process.cwd(), 'data', 'projects.json'));
  });
});

describe('readData', () => {
  it('reads and validates the data file', async () => {
    const data = await readData(tmpFile);
    expect(data.projects[0].id).toBe('a');
  });

  it('uses getDataPath() by default (picks up env var changes)', async () => {
    process.env.BOLONG_DATA_PATH = tmpFile;
    const data = await readData();
    expect(data.projects[0].id).toBe('a');
  });

  it('throws when file content fails schema validation', async () => {
    await fs.writeFile(tmpFile, JSON.stringify({ categories: [], projects: [{ id: '!bad', title: '', description: '', categoryId: 'x', url: 'oops', createdAt: 'oops' }] }, null, 2));
    await expect(readData(tmpFile)).rejects.toThrow();
  });
});

describe('writeData', () => {
  it('writes pretty-printed JSON ending in a newline', async () => {
    await writeData(sample, tmpFile);
    const content = await fs.readFile(tmpFile, 'utf8');
    expect(content.endsWith('\n')).toBe(true);
    expect(content).toContain('  "categories"');
  });

  it('refuses to write data that fails schema validation', async () => {
    const bad = { ...sample, projects: [{ ...sample.projects[0], url: 'oops' }] } as unknown as ProjectsData;
    await expect(writeData(bad, tmpFile)).rejects.toThrow();
  });
});
