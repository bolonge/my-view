export const metadata = { title: 'About — bolong' };

export default function AboutPage() {
  return (
    <article className="max-w-2xl">
      <h1 className="text-3xl font-bold">About</h1>
      <p className="mt-4 leading-relaxed text-muted">
        bolong은 내가 만든 작은 프로젝트들을 한 곳에 모아놓은 카탈로그입니다.
      </p>
      <p className="mt-2 leading-relaxed text-muted">
        Made by{' '}
        <a className="text-accent underline" href="https://github.com/gubonhong" target="_blank" rel="noopener noreferrer">
          gubonhong
        </a>
        .
      </p>
    </article>
  );
}
