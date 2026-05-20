import Link from 'next/link';
import { readData } from '@/lib/projects-io';
import { CategoryEditor } from '@/components/admin/CategoryEditor';
import { ProjectFormLauncher } from '@/components/admin/ProjectFormLauncher';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const data = await readData();

  return (
    <div className="flex flex-col gap-10">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">bolong · Admin</h1>
        <Link href="/" className="text-sm text-muted hover:text-accent">
          ← Back to site
        </Link>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Categories</h2>
        <CategoryEditor categories={data.categories} />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Projects</h2>
          <ProjectFormLauncher mode="create" categories={data.categories} />
        </div>
        <ul className="divide-y divide-border rounded border border-border">
          {data.projects.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="flex flex-col">
                <span className="font-medium">{p.title}</span>
                <span className="text-xs text-muted">
                  {p.categoryId} · {p.createdAt} · <span className="font-mono">{p.url}</span>
                </span>
              </div>
              <ProjectFormLauncher mode="edit" project={p} categories={data.categories} />
            </li>
          ))}
        </ul>
      </section>

      <p className="rounded border border-dashed border-border bg-card p-4 text-sm text-muted">
        변경사항은 <code className="rounded bg-white px-1">data/projects.json</code>에 직접 기록됩니다.
        터미널에서 <code className="rounded bg-white px-1">git status</code>로 확인 후 커밋해 주세요.
      </p>
    </div>
  );
}
