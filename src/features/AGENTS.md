<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-07-12 | Updated: 2026-12-29 -->

# features

## Purpose

도메인 단위로 잘라낸 기능 모듈. 각 feature는 components/data(또는 content)/hooks/types를 자체적으로 갖는 수직 구조다.

## Subdirectories

| Directory      | Purpose                                                                       |
| -------------- | ----------------------------------------------------------------------------- |
| `portfolio/`   | 홈 화면의 모든 섹션과 정형 데이터 (see `portfolio/AGENTS.md`)                 |
| `doc/`         | MDX 콘텐츠 엔진 — 블로그 글·컴포넌트 문서의 원본과 로딩 (see `doc/AGENTS.md`) |
| `blog/`        | 블로그 목록·검색·시리즈 목차 UI (see `blog/AGENTS.md`)                        |
| `system/`      | 컴포넌트와 블록의 목록, 상세, 예제 및 설치 안내                               |
| `playground/`  | MDX 기반 컴포넌트의 인터랙티브 예제와 설정                                    |
| `foundations/` | 디자인 기준 가이드                                                            |
| `pdf/`         | 이력서와 포트폴리오 PDF 렌더링                                                |
| `preview/`     | 출력 문서 미리보기                                                            |

## 컴포넌트 갤러리

- `system/gallery/`는 목록과 탭, 화면 설정을 조립한다. 검색과 단축키는 `search/`, URL·스크롤 복원은 `navigation/`에서 관리한다.
- `system/detail/`은 상세 화면, `preview/`는 미리보기, `installation/`은 예제 소스와 설치 명령을 담당한다.
- `system/data/catalog.json`과 `system/examples/`를 바꾼 후 `node design-system/scripts/sync.mjs`로 예제 로더를 갱신한다. 블록 목록은 `system/data/showcase.ts`, 구현은 `system/blocks/`에 둔다.
- `system/data/block-usage.server.ts`는 레지스트리 원문을 서버에서만 읽는다. 클라이언트에는 연관 항목만 전달한다.
- [검수 안내](../../design-system/README.md)에서 기능별 브라우저 검사를 확인한다.

## For AI Agents

### Working In This Directory

- 역할 분담: **doc이 콘텐츠를 소유**하고(원본 MDX + 로딩 로직), **blog는 그것을 화면에 그리는 UI**, **portfolio는 홈의 정형 데이터와 섹션**이다. 콘텐츠 관련 작업은 먼저 doc에서 시작할 것.
- 갤러리는 `playground`의 설정을 사용하고, 미리보기와 PDF는 포트폴리오 데이터를 공유한다. 기존 데이터를 다시 정의하지 않는다.

## Dependencies

### Internal

- 공용 UI·유틸은 `src/components`, `src/lib`, `src/utils`에서 가져온다.

<!-- MANUAL: Any manually added notes below this line are preserved on regeneration -->
