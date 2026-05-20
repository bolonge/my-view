import Link from 'next/link';

export function Header() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight">
          bolong
        </Link>
        <nav className="flex items-center gap-6 text-sm text-muted">
          <Link href="/" className="hover:text-[var(--text)]">Projects</Link>
          <Link href="/about" className="hover:text-[var(--text)]">About</Link>
        </nav>
      </div>
    </header>
  );
}
