import { NextResponse } from 'next/server';
import { promises as fs } from 'node:fs';
import path from 'node:path';

const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
const THUMBS_DIR = path.join(process.cwd(), 'public', 'thumbnails');

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Expected multipart/form-data' }, { status: 400 });
  }

  const projectId = form.get('projectId');
  const file = form.get('file');

  if (typeof projectId !== 'string' || !/^[a-z0-9-]+$/.test(projectId)) {
    return NextResponse.json({ error: 'Missing or invalid projectId' }, { status: 400 });
  }
  if (!(file instanceof Blob) || typeof (file as File).name !== 'string') {
    return NextResponse.json({ error: 'Missing file' }, { status: 400 });
  }

  const ext = path.extname((file as File).name).toLowerCase();
  if (!ALLOWED_EXTS.has(ext)) {
    return NextResponse.json({ error: `Extension ${ext} not allowed` }, { status: 400 });
  }

  await fs.mkdir(THUMBS_DIR, { recursive: true });
  const target = path.join(THUMBS_DIR, `${projectId}${ext}`);
  const bytes = new Uint8Array(await (file as Blob).arrayBuffer());
  await fs.writeFile(target, bytes);

  return NextResponse.json({ path: `/thumbnails/${projectId}${ext}` }, { status: 201 });
}
