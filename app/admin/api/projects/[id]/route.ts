import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/projects-io';
import { ProjectSchema } from '@/lib/schema';

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = ProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  if (parsed.data.id !== id) {
    return NextResponse.json({ error: 'URL id and body id must match' }, { status: 400 });
  }

  const data = await readData();
  const idx = data.projects.findIndex((p) => p.id === id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (!data.categories.some((c) => c.id === parsed.data.categoryId)) {
    return NextResponse.json(
      { error: `Unknown categoryId "${parsed.data.categoryId}"` },
      { status: 400 },
    );
  }

  data.projects[idx] = parsed.data;
  await writeData(data);
  return NextResponse.json(parsed.data);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const data = await readData();
  const idx = data.projects.findIndex((p) => p.id === id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const [removed] = data.projects.splice(idx, 1);
  await writeData(data);

  // Clean up any thumbnail files we own for this project (extension may vary).
  if (removed.thumbnail?.startsWith(`/thumbnails/${removed.id}.`)) {
    const filename = path.basename(removed.thumbnail);
    await fs.unlink(path.join(process.cwd(), 'public', 'thumbnails', filename)).catch(() => {});
  }

  return NextResponse.json(removed);
}
