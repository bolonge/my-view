# bolong — 프로젝트 카탈로그 / 허브 디자인

작성일: 2026-05-19

## 개요

내가 만든 프로젝트(웹 게임, 웹 도구 등)를 한 곳에 모아 보여주는 카탈로그 사이트.
이 사이트 자체는 프로젝트를 호스팅하지 않으며, 각 프로젝트의 외부 URL 또는 사이트 내부 경로로 안내한다.

- **용도**: 포트폴리오 + 개인 허브 겸용
- **운영 모델**: 정적 사이트 + dev 전용 admin
- **확장 방향**: 향후 블로그(텍스트 콘텐츠) 추가 가능하도록 데이터 구조 분리

## 결정 사항 요약

| 항목 | 결정 |
|------|------|
| 스택 | Next.js 14+ (App Router), React 18, TypeScript |
| 스타일 | Tailwind CSS, CSS 변수로 테마 |
| 검증 | zod |
| 저장소 | `data/projects.json` (레포 커밋, 단일 진실 공급원) |
| 메인 레이아웃 | 헤더 + 카테고리 탭 필터 + 카드 그리드 |
| 비주얼 톤 | 미니멀 라이트, 액센트 컬러 `#E94E1B` (버밀리언) |
| Admin | `npm run dev` 로컬에서만 동작, API route로 JSON 파일 수정 |
| 카드 클릭 | 카드 전체 영역 클릭 시 이동. 외부 URL은 새 탭, 내부 경로는 같은 탭 |
| 정렬 | `featured: true` 먼저, 그 다음 `createdAt` 내림차순 |
| 블로그 | v1 스코프 제외 |

## 아키텍처 접근

- 빌드 시점에 `projects.json`을 import해서 정적 페이지로 생성. Vercel/GitHub Pages 어디든 배포 가능.
- 카테고리 탭 필터는 클라이언트 사이드 state로 처리 (정적 페이지지만 인터랙션은 즉시).
- Admin은 `process.env.NODE_ENV === 'production'`이면 라우트가 사라지도록 분리 — 배포된 사이트에서는 admin 자체가 존재하지 않아 보안 걱정 없음.
- 모듈 경계: 카드 UI / 필터 로직 / 데이터 로딩 / Admin 폼이 각각 독립. 나중에 데이터 소스를 Supabase로 교체하거나 블로그를 추가할 때 영향 범위가 작다.

## 파일 구조

```
bolong/
├─ app/
│  ├─ layout.tsx              # 공통 헤더/푸터, 폰트, 테마 CSS 변수
│  ├─ page.tsx                # 메인 대시보드 (탭 + 그리드)
│  ├─ about/page.tsx          # 간단한 소개 페이지
│  ├─ not-found.tsx           # 커스텀 404
│  └─ admin/                  # dev 빌드에서만 노출
│     ├─ page.tsx             # 프로젝트/카테고리 관리 UI
│     └─ api/projects/route.ts # POST/PUT/DELETE → projects.json 수정
├─ data/
│  └─ projects.json           # 단일 진실 공급원
├─ lib/
│  ├─ projects.ts             # JSON 로딩, 카테고리 추출, 필터링 함수
│  └─ schema.ts               # zod 스키마 (Project 타입 검증)
├─ components/
│  ├─ ProjectCard.tsx         # 카드 (전체 클릭 영역 → 외부/내부 분기)
│  ├─ CategoryTabs.tsx        # 탭 필터 컴포넌트
│  ├─ ProjectGrid.tsx         # 필터링 + 그리드 렌더링 (client component)
│  └─ Header.tsx              # 상단 네비
├─ styles/
│  └─ globals.css             # CSS 변수: --accent: #E94E1B 등
├─ public/
│  └─ thumbnails/             # 프로젝트 썸네일 이미지
├─ next.config.js             # prod 빌드에서 /admin 제외 설정
├─ tailwind.config.ts         # accent: 'var(--accent)' 등록
└─ package.json
```

## 데이터 스키마

### `data/projects.json`

```json
{
  "categories": [
    { "id": "game",  "label": "Games" },
    { "id": "tool",  "label": "Tools" },
    { "id": "misc",  "label": "기타" }
  ],
  "projects": [
    {
      "id": "snake-2026",
      "title": "Snake Game",
      "description": "키보드로 조작하는 클래식 스네이크 게임.",
      "categoryId": "game",
      "url": "https://gubonhong.github.io/snake/",
      "thumbnail": "/thumbnails/snake.png",
      "tags": ["JavaScript", "Canvas"],
      "createdAt": "2026-03-12",
      "featured": false
    }
  ]
}
```

### 필드 의미

- `id` — slug 형식 고유 식별자 (URL/React key용, 정규식 `^[a-z0-9-]+$`)
- `title` — 카드 제목
- `description` — 카드 본문 (2줄까지 표시, 넘치면 말줄임)
- `categoryId` — `categories[].id` 중 하나와 정합성 검증
- `url` — 클릭 시 이동할 대상. **하나의 필드로 외부/내부 모두 처리:**
  - `http://` 또는 `https://`로 시작 → 외부, `<a target="_blank" rel="noopener noreferrer">`로 새 탭
  - `/`로 시작 → 내부, Next.js `<Link>`로 같은 탭 클라이언트 사이드 네비게이션
- `thumbnail` — `/public/thumbnails/` 경로 또는 외부 이미지 URL. 없으면 다홍색 placeholder
- `tags` — 카드 하단에 작은 회색 배지로 표시
- `createdAt` — ISO 날짜 (`YYYY-MM-DD`). 카드에 `2026.03.12` 형식으로 표시 + 정렬 기준
- `featured` — `true`면 그리드 상단으로 끌어올림

### zod 스키마 (`lib/schema.ts`)

```ts
export const CategorySchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
});

export const ProjectSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  description: z.string(),
  categoryId: z.string(),
  url: z.string().refine(
    (v) => /^https?:\/\//.test(v) || v.startsWith('/'),
    { message: "Must be an absolute URL (https://...) or a site-internal path (/...)" }
  ),
  thumbnail: z.string().optional(),
  tags: z.array(z.string()).default([]),
  createdAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  featured: z.boolean().default(false),
});

export const ProjectsDataSchema = z.object({
  categories: z.array(CategorySchema),
  projects: z.array(ProjectSchema),
}).refine(
  (data) => data.projects.every(p =>
    data.categories.some(c => c.id === p.categoryId)
  ),
  { message: "Project references unknown categoryId" }
);
```

## 페이지 구성

### `/` — 메인 대시보드 (정적 생성)

- **헤더**: 좌측 `bolong` 로고/홈 링크, 우측 `Projects · About` 네비
- **타이틀 영역**: 큰 제목 + 한 줄 소개
- **카테고리 탭**: `[전체] [Games] [Tools] [기타]` — `categories[]`에서 자동 생성 + 항상 `전체` 추가
- **프로젝트 그리드**: 반응형 (모바일 1열 / 태블릿 2열 / 데스크탑 3열)
- **빈 상태**: 카테고리에 프로젝트가 0개면 "이 카테고리는 아직 비어있어요" 안내

### ProjectCard 구조

전체 영역이 클릭 가능 (외부 URL이면 `<a target="_blank">`, 내부 path면 `<Link>`).

```
┌─────────────────────────────┐
│  [썸네일 16:9]               │  ← 없으면 다홍색 placeholder
├─────────────────────────────┤
│  [GAME]          2026.03.12 │  ← 카테고리 뱃지 + 날짜
│  Snake Game                 │  ← title
│  키보드로 조작하는 클래식... │  ← description (2줄 클램프)
│  JavaScript  Canvas         │  ← tags
└─────────────────────────────┘
```

- 호버: `translateY(-2px)` + 다홍색 보더 강조
- 외부 링크는 우측 상단에 ↗ 아이콘

### `/about` — 소개 페이지

본인 짧은 소개 + 연락처(GitHub, 이메일 등). v1은 가볍게.

### `/admin` — 프로젝트 관리 (dev 전용)

다음 섹션 참조.

### 404 페이지

`app/not-found.tsx` 커스터마이즈 — "이 페이지는 없어요" + 홈으로 가는 다홍색 버튼.

### SEO / 메타데이터

- `app/layout.tsx`에 기본 `<title>`, OG 이미지 설정
- 메인 페이지에 `<script type="application/ld+json">`으로 ItemList 스키마 — 검색엔진에 프로젝트 목록 노출

## Admin 흐름 (dev 전용)

### `/admin` 페이지 구조

```
┌────────────────────────────────────────────────┐
│  bolong · Admin                                │
├────────────────────────────────────────────────┤
│  [+ 새 프로젝트 추가]                            │
│                                                │
│  Categories                                    │
│  · game (Games)   [수정] [삭제]                  │
│  · tool (Tools)   [수정] [삭제]                  │
│  [+ 카테고리 추가]                                │
│                                                │
│  Projects                                      │
│  ┌──────────────────────────────────────────┐ │
│  │ Snake Game · GAME · 2026-03-12  [수정][🗑]│ │
│  │ Todo Tool  · TOOL · 2026-04-01  [수정][🗑]│ │
│  └──────────────────────────────────────────┘ │
└────────────────────────────────────────────────┘
```

### 추가/수정 폼

- 필드: `title`, `description`(textarea), `categoryId`(select), `url`(text), `thumbnail`(파일 업로드 or 경로 입력), `tags`(쉼표 구분), `createdAt`(date picker, 기본 오늘), `featured`(checkbox)
- `id`는 `title`로부터 자동 슬러그화 (수동 수정 가능)
- 저장 시 zod로 검증 → 실패하면 폼 위에 빨간 메시지
- 성공 시 토스트 + 목록 즉시 갱신

### 데이터 흐름

```
[Admin 폼]  →  POST/PUT/DELETE /admin/api/projects
                │
                ├─ zod 검증
                ├─ data/projects.json 읽기
                ├─ 항목 추가/수정/삭제
                └─ data/projects.json 다시 쓰기 (2-space 들여쓰기)

[저장 완료]  →  화면 갱신 + "git status로 변경사항 확인하세요" 안내
```

### 썸네일 업로드

- `<input type="file">` 선택 → multipart로 API에 전송 → 업로드한 파일의 확장자를 유지해 `public/thumbnails/{id}.{ext}`로 저장 → 폼의 `thumbnail` 필드는 자동으로 같은 경로(`/thumbnails/{id}.{ext}`)로 설정
- 허용 확장자: `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif` (API에서 검증)
- 또는 경로/외부 이미지 URL을 직접 입력하는 옵션도 제공

### Prod 빌드에서 Admin 제외

`next.config.js`:

```js
async redirects() {
  if (process.env.NODE_ENV === 'production') {
    return [
      { source: '/admin/:path*', destination: '/', permanent: false },
    ];
  }
  return [];
}
```

`/admin/api/*` route도 prod에서 404 처리.

### 배포 워크플로우

1. `npm run dev` → http://localhost:3000/admin
2. 프로젝트 추가/수정/삭제 → 자동으로 `data/projects.json` 갱신
3. 터미널에서 `git diff`로 변경사항 확인
4. `git add . && git commit -m "..." && git push` → 자동 배포

## 스타일 시스템

- CSS 변수 `--accent: #E94E1B`를 `styles/globals.css`에 정의
- Tailwind config에 `accent: 'var(--accent)'` 등록 → `bg-accent`, `text-accent`, `border-accent` 사용
- 폰트: 시스템 폰트 스택 (Inter 또는 시스템 산세리프)
- 색상 팔레트:
  - 배경 `#ffffff`
  - 텍스트 `#111111` (본문), `#666666` (보조)
  - 카드 보더 `#eeeeee`, 카드 배경 `#fafafa`
  - 액센트 `#E94E1B`

## 에러 처리 & 테스트

- **에러**: zod 검증 실패는 폼에 인라인 표시 / 파일 쓰기 실패는 토스트 알림
- **테스트**: 핵심 로직(필터링, 슬러그 생성, 스키마 검증)만 Vitest로 단위 테스트. UI는 수동 확인.

## 확장 여지 (향후)

- **블로그**: `data/posts.json` 같은 별도 파일로 평행 구조 유지. `/blog` 라우트 추가
- **다국어**: `title` → `{ ko, en }` 형태로 확장 가능
- **데이터 소스 교체**: `lib/projects.ts`만 수정해서 Supabase 등으로 전환 가능
- **검색**: 클라이언트 사이드 fuse.js 정도면 충분

## 비스코프 (v1에서 명시적으로 제외)

- 블로그 (텍스트 콘텐츠 게시)
- 사용자 인증 / 회원가입
- 댓글 / 좋아요
- 다국어
- 배포된 사이트에서의 admin 접근
- 데이터베이스 / 백엔드
