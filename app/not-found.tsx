import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="text-2xl font-bold">이 페이지는 없어요</h1>
      <p className="text-muted">URL을 다시 확인하거나 홈으로 돌아가 주세요.</p>
      <Link href="/" className="rounded bg-accent px-4 py-2 text-sm font-medium text-white">
        홈으로
      </Link>
    </div>
  );
}
