import type { Project } from "@/features/portfolio/types/projects"

import { PROJECTS, WORK_PROJECTS } from "./projects"
import { TECH_STACK } from "./tech-stack"
import { USER } from "./user"

export const RESUME_INTRO = USER.about.trim().split("\n\n")[0]

const resumeSkillGroups = [
  {
    label: "프론트엔드",
    keys: ["typescript", "react", "nextjs", "tailwindcss"],
  },
  { label: "디자인 시스템", keys: ["shadcn-ui", "radixui", "figma"] },
  { label: "RAG·스트리밍", keys: ["vercel-ai-sdk", "assistant-ui", "sse"] },
  { label: "테스트", keys: ["playwright"] },
]

const skillNames = new Map(TECH_STACK.map(({ key, title }) => [key, title]))

export const RESUME_TECH_STACK = resumeSkillGroups.map(({ label, keys }) => ({
  label,
  skills: keys.flatMap((key) => {
    const title = skillNames.get(key)
    return title ? [title] : []
  }),
}))

const resumeCaseGroups = [
  {
    title: "업무용 웹과 생성형 AI",
    cases: [
      {
        id: "g-corp-genai-platform",
        contribution: `공통 디자인 시스템을 사용하는 Next.js 모노레포에서 생성형 AI 플랫폼의 프론트엔드 개발에 참여했어요.

- RAG 챗봇, AI 회의록, 비주얼 에이전트 빌더 화면을 개발했어요.
- SSE로 받은 토큰을 채팅 화면에 이어 붙여, 답변 전체가 완성되기 전에도 읽을 수 있게 했어요.`,
      },
      {
        id: "d-corp-custom-genai",
        contribution: `같은 코드베이스를 내부망과 외부망에 배포하는 사내 생성형 AI 서비스에서 프론트엔드를 맡았어요.

- RAG 챗봇과 문서 분석·보고서 생성 화면을 만들고, SSE 응답을 채팅 UI에 연결했어요.
- 운영자가 지식 DB·프롬프트·사용 통계를 다룰 수 있는 관리자 콘솔을 구현했어요.`,
      },
      {
        id: "w-corp-genai-rag",
        contribution: `챗봇·관리·커뮤니티 앱으로 나뉜 업무용 RAG 서비스의 프론트엔드를 개발했어요.

- 업무 도메인별 RAG 백엔드를 Vercel AI SDK 커스텀 프로바이더로 묶어 스트리밍 채팅 UI에 연결했어요.
- HWP·PDF 뷰어와 문서 전처리 관리 화면을 구현했어요.`,
      },
      {
        id: "gridone-homepage",
        contribution: `Next.js로 그리드원 공식 홈페이지를 개발하고 운영했어요.

- AI 에이전트와 솔루션 소개, 자료실, 문의 등 방문자가 사용하는 화면을 만들었어요.
- 운영자가 직접 콘텐츠를 편집하고 게시물을 관리할 수 있도록 관리자용 에디터와 게시판을 구현했어요.`,
      },
    ],
  },
  {
    title: "RPA 포털 퍼블리싱",
    cases: [
      {
        id: "k-life-rpa-portal",
        contribution:
          "Pug 템플릿과 SCSS 기반 공통 UI로 반복 화면을 정리했어요. 라이트·다크·자동 테마와 차트, 간트, 캘린더 같은 대시보드 화면을 구현했어요.",
      },
      {
        id: "n-bank-rpa",
        contribution:
          "Bootstrap 4와 jQuery로 RPA 운영 포털의 대시보드, 모니터링, 스케줄 간트, 게시판을 퍼블리싱했어요. 내비게이션과 데이터 테이블처럼 반복되는 UI는 공통 스크립트와 스타일로 정리했어요.",
      },
    ],
  },
]

const allProjects = new Map(
  [...PROJECTS, ...WORK_PROJECTS].map((project) => [project.id, project])
)

export const RESUME_CASE_GROUPS = resumeCaseGroups.map(({ title, cases }) => ({
  title,
  cases: cases.flatMap(({ id, contribution }) => {
    const project = allProjects.get(id)
    return project ? [{ project, contribution }] : []
  }),
}))

const FEATURED_IDS = new Set([
  "g-corp-genai-platform",
  "d-corp-custom-genai",
  "krdscn-ui",
])

const portfolioPreviewFiles: Partial<Record<string, string[]>> = {
  "g-corp-genai-platform": ["01.webp", "02.webp", "04.webp"],
  "d-corp-custom-genai": ["01.webp", "03.webp", "04.webp"],
  "w-corp-genai-rag": ["02.webp", "04.webp"],
  "gridone-homepage": ["01.webp", "02.webp"],
  "k-life-rpa-portal": ["02.webp", "03.webp"],
  "n-bank-rpa": ["02.webp", "03.webp"],
}

const portfolioDescriptions: Partial<Record<string, string>> = {
  "g-corp-genai-platform": `RAG 검색, AI 회의록, 에이전트 등 성격이 다른 생성형 AI 기능을 한곳에서 사용할 수 있는 업무 플랫폼이에요. Next.js 모노레포에서 각 서비스가 공통 디자인 시스템을 공유하는 팀 프로젝트였어요. 표시한 기간은 프론트엔드 개발에 참여한 기간이에요.

저는 RAG 챗봇, AI 회의록, 비주얼 에이전트 빌더 화면을 개발했어요. 업무 기능마다 화면은 달랐지만, 반복되는 UI에는 팀의 공통 컴포넌트를 사용했어요.

채팅에서는 SSE로 응답 토큰을 받아, 도착하는 대로 답변에 이어 붙였어요. 사용자는 답변이 모두 생성될 때까지 기다리지 않고 앞부분부터 읽을 수 있어요. 아래 화면은 RAG 검색으로 진입하는 홈, 업무 에이전트를 찾는 목록, 검색에 쓰이는 문서를 관리하는 화면이에요.`,
  "d-corp-custom-genai": `사내 문서를 바탕으로 질문에 답하고, 문서 분석이나 보고서 작성을 돕는 생성형 AI 서비스예요. 같은 코드베이스를 내부망과 외부망에 나눠 배포하는 구조에서 프론트엔드를 맡았어요.

사용자 화면에서는 RAG 챗봇과 문서 분석·보고서 생성 기능을 구현했어요. 챗봇에서는 백엔드의 SSE 응답을 화면으로 연결해 생성 중인 답변을 보여줬어요. 문서 작업 화면에서는 사용자가 하려는 일에 따라 보고서 생성과 요약을 각각 사용할 수 있게 했어요.

서비스를 사용하는 화면과 데이터를 관리하는 화면은 필요한 정보가 달라요. 그래서 문서 도구와 별개로, 운영자가 지식 DB와 프롬프트를 관리하고 통계를 볼 수 있는 콘솔도 구현했어요. 아래 화면에서 서비스 진입부터 보고서 생성, 문서 요약까지 사용자 쪽의 흐름을 볼 수 있어요.`,
  "w-corp-genai-rag": `업무 문서를 근거로 답하는 RAG 서비스의 프론트엔드를 처음부터 개발했어요. 챗봇·관리·커뮤니티 앱을 나눠 구성했고, HWP·PDF 뷰어와 문서 전처리 관리 화면도 구현했어요.

채팅에서는 완성된 답변을 기다리지 않고, 생성 중인 답변을 먼저 읽을 수 있게 했어요. 업무별 RAG 백엔드의 응답을 Vercel AI SDK가 읽을 수 있는 스트림으로 변환하는 커스텀 프로바이더를 구현했어요. 변환 로직을 화면과 분리해, 같은 채팅 UI에서 업무별 백엔드의 답변을 도착하는 대로 보여줄 수 있었어요.`,
}

const krdsImplementationNotes = `다른 팀도 같은 동작을 다시 만들 필요 없도록 컴포넌트와 사용 예제를 공개했어요. [krdscn/ui를 만든 이유](https://smlee.info/blog/krdscn-ui-why)를 블로그에 정리했어요.

모달은 shadcn/ui와 Radix의 키보드 조작과 초점 복귀를 살리고, 래퍼에서 KRDS의 색과 크기를 적용했어요. 반대로 치수 체계가 다른 버튼은 직접 만들었어요. 폼에서는 입력창과 오류 문구를 연결하고, 빨간 테두리도 같은 aria-invalid 상태를 따르게 했어요. [폼 접근성 설계](https://smlee.info/blog/krdscn-ui-a11y-story)에서 자세히 볼 수 있어요.

공식 데모와 구현 화면은 여백과 배율이 달라 픽셀 비교에 적합하지 않았어요. 대신 Playwright로 팝업과 달력을 열어 두 화면을 나란히 캡처했고, 직접 비교해 체크박스 라벨 정렬 차이를 찾아 고쳤어요. [시각 검증 과정](https://smlee.info/blog/krdscn-ui-proving)에 이 판단을 남겼어요.`

const portfolioCaptions: Partial<Record<string, string>> = {
  "/images/projects/g-corp-genai-platform/01.webp":
    "카테고리로 RAG 검색을 시작하는 서비스 홈",
  "/images/projects/g-corp-genai-platform/02.webp":
    "업무에 사용할 에이전트를 찾는 목록",
  "/images/projects/g-corp-genai-platform/04.webp":
    "검색에 쓰이는 문서와 폴더를 관리하는 화면",
  "/images/projects/d-corp-custom-genai/01.webp":
    "지식 검색과 AI 도구를 함께 제공하는 서비스 홈",
  "/images/projects/d-corp-custom-genai/03.webp":
    "문서를 바탕으로 보고서를 만드는 화면",
  "/images/projects/d-corp-custom-genai/04.webp":
    "문서에 맞는 요약 유형을 선택하는 화면",
}

// Document excerpts leave the full preview galleries on the homepage.
function forPortfolioDocument(project: Project): Project {
  const files = portfolioPreviewFiles[project.id]
  const previews = files
    ? project.previews?.filter(({ src }) =>
        files.some((file) => src.endsWith(`/${file}`))
      )
    : project.previews?.slice(0, 1)

  return {
    ...project,
    description:
      project.id === "krdscn-ui"
        ? [project.description, krdsImplementationNotes]
            .filter(Boolean)
            .join("\n\n")
        : (portfolioDescriptions[project.id] ?? project.description),
    previews: previews?.map((preview) => ({
      ...preview,
      caption: portfolioCaptions[preview.src] ?? preview.caption,
    })),
  }
}

export const PORTFOLIO_FEATURED_PROJECTS = [...FEATURED_IDS].flatMap((id) => {
  const project = allProjects.get(id)
  return project ? [forPortfolioDocument(project)] : []
})

const PORTFOLIO_OTHER_PERSONAL_PROJECTS = PROJECTS.filter(
  ({ id }) => !FEATURED_IDS.has(id)
).map(forPortfolioDocument)

const PORTFOLIO_OTHER_WORK_PROJECTS = WORK_PROJECTS.filter(
  ({ id }) => !FEATURED_IDS.has(id)
).map(forPortfolioDocument)

export const PORTFOLIO_SECTIONS = [
  { title: "대표 프로젝트", projects: PORTFOLIO_FEATURED_PROJECTS },
  { title: "다른 업무 프로젝트", projects: PORTFOLIO_OTHER_WORK_PROJECTS },
  { title: "다른 개인 프로젝트", projects: PORTFOLIO_OTHER_PERSONAL_PROJECTS },
]
