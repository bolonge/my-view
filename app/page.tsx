import data from '@/data/projects.json';
import { ProjectsDataSchema } from '@/lib/schema';
import { ProjectGrid } from '@/components/ProjectGrid';

const parsed = ProjectsDataSchema.parse(data);

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <section>
        <h1 className="text-3xl font-bold tracking-tight">내가 만든 것들</h1>
        <p className="mt-2 text-muted">게임, 도구, 그리고 자잘한 실험들.</p>
      </section>
      <ProjectGrid projects={parsed.projects} categories={parsed.categories} />
    </div>
  );
}
