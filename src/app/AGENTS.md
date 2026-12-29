<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-07-12 | Updated: 2026-12-29 -->

# app

## Purpose

Next.js App Router에서 사이트 화면, 문서 미리보기, LLM용 텍스트, RSS와 OG 이미지, SEO 경로를 관리한다.

## Key Files

| File                       | Description                                                            |
| -------------------------- | ---------------------------------------------------------------------- |
| `layout.tsx`               | 루트 레이아웃 (폰트, 프로바이더, 전역 JSON-LD)                         |
| `(app)/page.tsx`           | 홈 — 포트폴리오 섹션들을 순서대로 조립하는 단일 파일                   |
| `(app)/(pages)/`           | 블로그 목록과 디자인 기준, 컴포넌트·블록 목록 및 상세                  |
| `(app)/(docs)/`            | 블로그 글과 문서 레이아웃                                              |
| `(preview)/`               | 이력서와 포트폴리오 미리보기                                           |
| `block-preview/`           | 개별 블록 미리보기                                                     |
| `(llms)/*/route.ts`        | `/llms.txt`, `/llms-full.txt`, `/experience.md` 등 LLM용 텍스트 라우트 |
| `(rss)/*/rss/route.ts`     | 블로그·컴포넌트 RSS 피드                                               |
| `og/simple/route.tsx`      | 동적 OG 이미지 (`/og/simple?title=...&description=...`)                |
| `sitemap.ts` / `robots.ts` | SEO 파일                                                               |

## For AI Agents

### Working In This Directory

- 블로그 글 추가는 라우트 수정이 필요 없다 — `src/features/doc/content/blog`에 MDX만 추가하면 목록·상세·시리즈 목차·RSS·llms 라우트에 전부 자동 반영된다.
- `(llms)` 라우트는 `features/portfolio/data`와 `features/doc`의 데이터를 재사용한다. 데이터 스키마를 바꾸면 이쪽 라우트도 함께 확인할 것.
- OG 이미지 URL의 title/description은 URL 인코딩된 쿼리 문자열이다 (`user.ts`의 `ogImage` 참고).
- 홈 섹션의 순서 변경은 `(app)/page.tsx` 한 파일에서 한다.

### Testing Requirements

- OG 이미지 경로는 `og/simple/route.test.ts`에서 검증한다. `yarn check-types` + `yarn lint`로 검증, 화면 확인은 `yarn dev`.

## Dependencies

### Internal

- `features/portfolio`(홈 섹션), `features/doc`(MDX 로딩), `features/blog`(목록 UI), `components/`(셸·MDX 렌더러)

<!-- MANUAL: Any manually added notes below this line are preserved on regeneration -->
