# smlee.info

> 좋은 기본값은 배려를 노력에서 구조로 바꾼다.

이 문장을 믿는 프론트엔드 엔지니어, 이승민의 포트폴리오예요. 그리고 이 저장소는 그 믿음을 시험해본 첫 번째 제품이고요.

**[사이트 보기](https://smlee.info)** · **[블로그](https://smlee.info/blog)** · **[krdscn/ui](https://krdscn-ui.smlee.info)**

## 소개 페이지 하나로 끝낼 수도 있었어요

포트폴리오는 보통 "저는 이런 사람이에요" 한 페이지면 충분하죠. 그런데 만들다 보니 욕심이 났어요. 어차피 만드는 거, 포트폴리오 자체가 일하는 방식을 보여주면 어떨까?

그래서 이 저장소에는 소개 페이지 말고도 이런 것들이 들어 있어요.

- **데이터로 만드는 홈** — 프로필·경력·프로젝트는 전부 `src/features/portfolio/data/*.ts`에 있어요. 문구를 고치고 싶으면 컴포넌트가 아니라 데이터만 만지면 돼요.
- **이야기로 쓰는 블로그** — `src/features/doc/content/blog/*.mdx`. 시리즈 목차는 별도 설정 없이 frontmatter 두 줄(`project`, `projectOrder`)로 자동으로 만들어져요.
- **나눠 쓰는 컴포넌트** — 이 사이트에서 쓰는 컴포넌트 일부는 shadcn 레지스트리로 공개돼 있어요. 아래 한 줄이면 여러분 프로젝트로 가져갈 수 있어요.

  ```bash
  npx shadcn@latest add https://smlee.info/r/text-flip.json
  ```

- **링크가 곧 명함** — 페이지 링크를 공유하면 `/og` 라우트가 미리보기 이미지를 그 자리에서 만들어줘요.
- **AI도 읽어가요** — 사이트 전체를 LLM이 읽기 좋은 형태로 내려주는 `/llms-full.txt` 라우트가 있어요.

## 프로젝트 구조

| 경로                                     | 관리하는 내용                                                        |
| ---------------------------------------- | -------------------------------------------------------------------- |
| `src/app/`                               | 화면과 공개 라우트                                                   |
| `src/features/`                          | 프로필과 경력, 블로그와 MDX 원본, PDF, 컴포넌트 갤러리와 디자인 기준 |
| `src/components/`                        | 사이트 공용 화면과 UI 원본                                           |
| `src/features/smlee/`                    | SMLEE의 컴포넌트, 블록, 디자인 기준과 예제                           |
| `src/registry/`, `src/scripts/`          | 공개 컴포넌트와 설치용 레지스트리 생성 도구                          |
| [디자인 시스템](DESIGN.md)               | 디자인 기준과 브라우저 검수 방법                                     |
| [브랜드 필름](apps/brand-film/README.md) | V5 영상 제작과 홈 재생 검수                                          |

`registry.json`, `public/r/`, `src/registry/__index__.tsx`, `src/registry/transformed/`는 `yarn registry:build`로 갱신해요. 홈페이지에서 재생하는 영상은 `public/brand-film/v5/`에 있어요.

## 문구를 쓸 때

먼저 그 화면을 쓰는 사람이 어디서 멈췄을지 떠올려요.

- **홈에서는 장면을 보여줘요.** ‘직관적인 문서 뷰어’보다 ‘답변을 읽다가 그 자리에서 원문을 열어요’가 더 구체적이에요.
- **이력서와 포트폴리오에서는 근거를 남겨요.** 사용자가 할 수 있게 된 일을 먼저 쓰고, 이어서 내가 맡은 범위와 구현 방식을 적어요. 팀이 한 일과 내가 한 일을 구분해요.
- **버튼에는 행동을, 오류에는 다음 방법을 써요.** ‘확인’ 대신 ‘검색어 지우기’, ‘복사 실패’ 대신 ‘이메일 주소를 복사하지 못했어요. 주소를 직접 선택해 복사해 주세요.’처럼요.
- **[영상](apps/brand-film/README.md)에서는 장면마다 한 가지씩만 말해요.** 질문을 읽을 시간을 두고, 다음 동작이 답을 보여주게 해요.

기능명과 실제 수치는 원본을 확인해요. 확인하지 않은 성과나 사용자의 말을 사실처럼 쓰지 않아요.

## 직접 돌려보기

```bash
yarn install
cp .env.example .env.local
yarn dev
```

http://localhost:3000 — 끝이에요.

| 명령어                | 하는 일                         |
| --------------------- | ------------------------------- |
| `yarn dev`            | 개발 서버                       |
| `yarn check-types`    | 타입 체크                       |
| `yarn lint`           | ESLint                          |
| `yarn test`           | Vitest                          |
| `yarn build`          | 프로덕션 빌드 (레지스트리 포함) |
| `yarn registry:build` | 컴포넌트 레지스트리만 빌드      |

## 읽을거리

정부 디자인 시스템(KRDS)을 코드로 옮기며 했던 고민들을 시리즈로 적었어요. 개발자가 아니어도 읽을 수 있게 썼고요.

1. [가이드는 있는데 코드가 없다](https://smlee.info/blog/krdscn-ui-why)
2. [만들지 않기로 했어요](https://smlee.info/blog/krdscn-ui-not-building)
3. [정부의 파랑은 몇 번일까](https://smlee.info/blog/krdscn-ui-tokens-story)
4. ["같다"는 말을 증명하기](https://smlee.info/blog/krdscn-ui-proving)
5. [마우스 없이 쓰는 사람들](https://smlee.info/blog/krdscn-ui-a11y-story)

## 만든 재료

Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · shadcn/ui (Radix UI + Base UI) · MDX (`next-mdx-remote` + `gray-matter`) · Wanted Sans & Monoplex KR

[chanhdai.com](https://chanhdai.com)을 포크해서 다시 지었어요.

## License

코드는 [MIT](LICENSE)예요 — 마음껏 가져가세요. 다만 글과 프로필·경력 같은 개인 데이터는 제 이야기니까, 포크하실 때는 여러분의 이야기로 채워주세요.
