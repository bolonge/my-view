import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/projects-io';
import { CategorySchema } from '@/lib/schema';

export async function POST(req: Request) {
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

  const data = await readData();
  if (data.categories.some((c) => c.id === parsed.data.id)) {
    return NextResponse.json({ error: 'Category id already exists' }, { status: 409 });
  }
  data.categories.push(parsed.data);
  await writeData(data);
  return NextResponse.json(parsed.data, { status: 201 });
}
