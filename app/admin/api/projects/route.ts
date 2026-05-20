import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/projects-io';
import { ProjectSchema } from '@/lib/schema';

export async function POST(req: Request) {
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
  const project = parsed.data;

  const data = await readData();
  if (data.projects.some((p) => p.id === project.id)) {
    return NextResponse.json(
      { error: `Project with id "${project.id}" already exists` },
      { status: 409 },
    );
  }
  if (!data.categories.some((c) => c.id === project.categoryId)) {
    return NextResponse.json(
      { error: `Unknown categoryId "${project.categoryId}"` },
      { status: 400 },
    );
  }

  data.projects.push(project);
  await writeData(data);
  return NextResponse.json(project, { status: 201 });
}
