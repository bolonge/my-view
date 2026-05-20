import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/Header';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bolong.example.com'),
  title: 'bolong — 내가 만든 것들',
  description: '내가 만든 게임, 도구, 프로젝트를 한 곳에 모아놓은 카탈로그.',
  openGraph: {
    title: 'bolong — 내가 만든 것들',
    description: '내가 만든 게임, 도구, 프로젝트를 한 곳에 모아놓은 카탈로그.',
    type: 'website',
    // Drop a 1200x630 image at public/og.png to populate this automatically.
    images: ['/og.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Header />
        <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
      </body>
    </html>
  );
}
