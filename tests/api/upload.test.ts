// @vitest-environment node
import { describe, it, expect, afterEach } from 'vitest';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { POST } from '@/app/admin/api/upload/route';

const thumbsDir = path.join(process.cwd(), 'public', 'thumbnails');

afterEach(async () => {
  for (const name of ['test-id.png', 'test-id.jpg', 'test-id.gif']) {
    await fs.unlink(path.join(thumbsDir, name)).catch(() => {});
  }
});

function makeReq(filename: string, bytes: Uint8Array, projectId = 'test-id', type = 'image/png') {
  const form = new FormData();
  form.append('projectId', projectId);
  form.append('file', new File([bytes], filename, { type }));
  return new Request('http://localhost/admin/api/upload', { method: 'POST', body: form });
}

describe('POST /admin/api/upload', () => {
  it('saves the file to public/thumbnails and returns the public path', async () => {
    const res = await POST(makeReq('snake.png', new Uint8Array([1, 2, 3])));
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.path).toBe('/thumbnails/test-id.png');
    const written = await fs.readFile(path.join(thumbsDir, 'test-id.png'));
    expect(Array.from(written)).toEqual([1, 2, 3]);
  });

  it('rejects unsupported extensions with 400', async () => {
    const res = await POST(makeReq('hax.exe', new Uint8Array([0]), 'test-id', 'application/octet-stream'));
    expect(res.status).toBe(400);
  });

  it('rejects requests missing projectId with 400', async () => {
    const form = new FormData();
    form.append('file', new File([new Uint8Array([1])], 'a.png', { type: 'image/png' }));
    const req = new Request('http://localhost/admin/api/upload', { method: 'POST', body: form });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
