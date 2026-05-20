import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/projects-io';
import { CategorySchema } from '@/lib/schema';

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = CategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  if (parsed.data.id !== id) {
    return NextResponse.json({ error: 'URL id and body id must match' }, { status: 400 });
  }

  const data = await readData();
  const idx = data.categories.findIndex((c) => c.id === id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  data.categories[idx] = parsed.data;
  await writeData(data);
  return NextResponse.json(parsed.data);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const data = await readData();
  const idx = data.categories.findIndex((c) => c.id === id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (data.projects.some((p) => p.categoryId === id)) {
    return NextResponse.json({ error: 'Category is still in use by projects' }, { status: 409 });
  }
  const [removed] = data.categories.splice(idx, 1);
  await writeData(data);
  return NextResponse.json(removed);
}
