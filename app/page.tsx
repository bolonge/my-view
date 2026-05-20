import data from '@/data/projects.json';
import { ProjectsDataSchema } from '@/lib/schema';
import { ProjectGrid } from '@/components/ProjectGrid';

const parsed = ProjectsDataSchema.parse(data);

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bolong.example.com';

function absoluteUrl(url: string): string {
  if (/^https?:\/\//.test(url)) return url;
  return `${SITE_URL.replace(/\/$/, '')}${url}`;
}

const itemListJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'bolong projects',
  itemListElement: parsed.projects.map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: p.title,
    url: absoluteUrl(p.url),
  })),
};

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <section>
        <h1 className="text-3xl font-bold tracking-tight">내가 만든 것들</h1>
        <p className="mt-2 text-muted">게임, 도구, 그리고 자잘한 실험들.</p>
      </section>
      <ProjectGrid projects={parsed.projects} categories={parsed.categories} />
    </div>
  );
}
