import type { Project } from "@/features/portfolio/types/projects"

import { EXPERIENCES } from "./experiences"
import { PROJECTS, WORK_PROJECTS } from "./projects"
import { TECH_STACK } from "./tech-stack"

export const RESUME_INTRO = `그리드원에서 6년 넘게 업무 자동화와 웹 서비스를 개발한 프론트엔드 엔지니어예요. RPA 개발로 시작해 운영 포털을 퍼블리싱했고, 국회사무처 파일럿의 스트리밍 채팅에서 한국가스기술공사의 생성형 AI 플랫폼까지 개발 범위를 넓혔어요. 그리드원 공식 홈페이지는 개발부터 공개 이후 운영까지 직접 맡았어요.

- 서비스 개발·운영: 그리드원 홈페이지의 솔루션 탐색·문의 화면과 관리자용 에디터를 만들었어요. 운영 담당자가 코드 수정 없이 콘텐츠를 고치고 게시할 수 있게 했어요.
- 생성형 AI·업무 도구: K-water GPT에서 업무별 RAG 응답을 같은 채팅 화면에 연결했어요. 직원이 생성 중인 답변을 읽고 HWP·PDF 원문까지 확인할 수 있게 했어요.
- 디자인 시스템·AI 활용: 사내 공통 컴포넌트와 디자인 토큰을 설계했어요. 개인 프로젝트 [krdscn/ui](https://krdscn-ui.smlee.info)는 AI를 활용해 개발하면서 접근성 기준과 공개 범위를 직접 정했고, 설치 가능한 UI 항목 43종을 공개했어요.
- 화면 검증: Playwright로 KRDS 공식 데모와 구현 화면에서 같은 동작을 캡처했어요. 두 화면을 직접 비교해 체크박스 라벨 정렬 차이를 찾아 고쳤어요.`

const resumeGridoneStory = `그리드원에서 RPA 개발자로 시작했어요. 사내 멘토·멘티 제도를 계기로 웹을 배워 농협은행과 교보생명의 운영 포털을 퍼블리싱했어요.

국회사무처 파일럿에서 스트리밍 채팅을 다뤘고, 사내 Automation Portal 개발에 참여했어요. 회사 홈페이지는 개발과 운영을 맡아, 방문자가 자료를 찾고 운영자가 콘텐츠를 직접 관리하는 화면을 함께 만들었어요.

K-water GPT에서는 같은 채팅 화면에서 업무별 답변과 원문을 볼 수 있게 했어요. 한국지역난방공사에서는 문서 분석·보고서 생성과 운영 콘솔까지 맡았고, 한국가스기술공사에서는 RAG 챗봇·AI 회의록·비주얼 에이전트 빌더의 프론트엔드를 개발했어요.`

export const RESUME_EXPERIENCES = EXPERIENCES.map((experience) =>
  experience.id === "gridone"
    ? {
        ...experience,
        positions: experience.positions.map((position) =>
          position.id === "1"
            ? { ...position, description: resumeGridoneStory }
            : position
        ),
      }
    : experience
)

const resumeSkillKeys = [
  "nextjs",
  "react",
  "typescript",
  "tailwindcss",
  "shadcn-ui",
  "swr",
  "jotai",
  "tanstack-query",
  "zod",
  "nodejs",
  "docker",
  "gitlab-ci",
  "playwright",
]

const skillNames = new Map(TECH_STACK.map(({ key, title }) => [key, title]))

export const RESUME_SKILLS = resumeSkillKeys.flatMap((key) => {
  const title = skillNames.get(key)
  return title ? [title] : []
})

const resumeCaseGroups = [
  {
    title: "서비스 개발·운영과 문서 뷰어",
    cases: [
      {
        id: "gridone-homepage",
        contribution:
          "그리드원 공식 홈페이지의 개발과 공개 후 운영을 맡았어요. Next.js로 고객용 솔루션 소개·자료실·문의 화면과 운영자용 에디터·게시판을 구현했어요. 방문자가 필요한 정보를 찾아 문의하고, 운영자는 개발자에게 코드 수정을 요청하지 않고 공지와 자료를 게시할 수 있게 했어요.",
      },
      {
        id: "gridone-ocr-viewer",
        contribution:
          "AI OCR이 문서에서 인식한 결과를 확인하는 Viewer의 프론트엔드를 개발했어요.",
      },
    ],
  },
  {
    title: "업무 포털과 생성형 AI: 국회 파일럿에서 공공 납품까지",
    cases: [
      {
        id: "national-assembly-ai-pilot",
        contribution:
          "운영 포털을 만들던 경험을 바탕으로 생성형 AI 파일럿의 프론트엔드에 참여했어요. POST 응답 스트림을 브라우저에서 읽어, 답변이 다 끝나기 전에도 생성되는 내용을 차례로 보여주는 채팅 화면을 만들었어요.",
      },
      {
        id: "gridone-automation-portal",
        contribution:
          "그리드원의 사내 업무 자동화 포털을 개발했어요. 이 포털이 이후 공공기관에 납품한 RAG 챗봇과 업무 도구의 전신이 됐어요.",
      },
      {
        id: "w-corp-genai-rag",
        contribution:
          "업무마다 다른 RAG 백엔드의 응답을 Vercel AI SDK 커스텀 프로바이더로 변환해 하나의 채팅 UI에 연결했어요. 직원은 생성 중인 답변과 HWP·PDF 원문을 확인하고, 운영자는 전처리 관리 화면에서 검색에 쓰이는 문서를 다룰 수 있게 됐어요.",
      },
      {
        id: "d-corp-custom-genai",
        contribution:
          "같은 코드베이스를 내부망과 외부망에 배포하는 서비스의 프론트엔드를 맡았어요. 직원용 스트리밍 채팅·문서 분석·보고서 생성 화면과 운영자용 콘솔을 분리했어요. 운영자는 별도 콘솔에서 지식 DB와 프롬프트를 관리하고 사용 통계를 확인할 수 있었어요.",
      },
      {
        id: "g-corp-genai-platform",
        contribution:
          "한국가스기술공사 플랫폼에서 RAG 챗봇·AI 회의록·비주얼 에이전트 빌더의 프론트엔드를 개발했어요. 팀의 공통 컴포넌트를 사용해 세 도구의 인터페이스를 구성했고, 채팅에서는 SSE 응답을 이어 붙여 사용자가 생성이 끝나기 전부터 답변을 읽을 수 있게 했어요.",
      },
    ],
  },
  {
    title: "RPA 개발에서 웹 퍼블리싱까지",
    cases: [
      {
        id: "kibo-rpa",
        contribution:
          "그리드원에서 RPA 개발자로 시작해 기술보증기금의 업무 자동화 사업에 참여했어요.",
      },
      {
        id: "ked-rpa",
        contribution:
          "한국기업데이터의 RPA 구축에 참여해 그리드원 솔루션을 활용한 업무 자동화 개발을 이어 갔어요.",
      },
      {
        id: "n-bank-rpa",
        contribution:
          "RPA 관리 포털 88개 화면의 퍼블리싱을 맡았어요. Bootstrap 4와 jQuery로 대시보드와 스케줄 화면을 만들고, 내비게이션·데이터 테이블은 공통 스크립트와 스타일로 정리해 여러 화면에서 같은 방식으로 동작하게 했어요.",
      },
      {
        id: "k-life-rpa-portal",
        contribution:
          "RPA 운영 포털 100여 개 화면을 퍼블리싱했어요. 반복되는 화면을 Pug 템플릿과 SCSS 공통 UI 킷으로 구성해, 대시보드·간트·캘린더에서 같은 UI를 재사용할 수 있게 했어요.",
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
  "gridone-homepage",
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
  "gridone-homepage": `새 공지 하나를 올리는 데 개발자가 꼭 필요할까요? 그리드원 공식 홈페이지를 개발하고 운영하면서 해결하고 싶었던 문제예요. 방문자는 솔루션을 알아보러 오지만, 운영 담당자는 공지와 자료를 계속 갱신해야 해요.

저는 Next.js로 솔루션 소개와 자료실·문의 화면을 만들고, 운영자용 에디터·게시판을 따로 구현했어요. 공개 이후 홈페이지 운영도 직접 맡았어요.

그 결과 고객은 사이트 안에서 정보를 찾고 문의할 수 있고, 운영 담당자는 개발자에게 코드 수정을 요청하지 않고 게시물을 직접 편집하고 공개할 수 있어요.`,
  "g-corp-genai-platform": `국회사무처 파일럿에서 다룬 일은 생성되는 답변을 화면에 보여주는 일이었어요. 한국가스기술공사에서는 문서를 검색하는 직원이 같은 플랫폼에서 회의록을 정리하고 업무 에이전트도 구성할 수 있어야 했어요.

팀은 Next.js 모노레포에서 디자인 시스템을 공유했어요. 저는 RAG 챗봇·AI 회의록·비주얼 에이전트 빌더의 프론트엔드를 맡아, 반복되는 UI에 팀의 공통 컴포넌트를 사용했어요. 채팅에서는 SSE로 응답 토큰을 받아 도착하는 순서대로 이어 붙였어요.

직원은 세 가지 작업을 한 플랫폼에서 하고, 채팅 답변 전체가 완성되기 전에도 앞부분부터 읽을 수 있어요. 표시한 기간은 제가 프론트엔드 개발에 참여한 기간이에요.`,
  "d-corp-custom-genai": `보고서를 만드는 직원과 답변에 쓰이는 지식을 관리하는 운영자에게 필요한 화면은 달라요. 같은 코드베이스를 내부망과 외부망에 배포하는 서비스에서 두 역할의 프론트엔드를 맡았어요.

직원용 화면과 관리 콘솔을 분리했어요. 직원은 답변이 생성되는 동안 읽기 시작할 수 있고, 같은 문서라도 목적에 따라 보고서 생성이나 요약을 선택할 수 있어요. 운영자는 별도 콘솔에서 지식 DB와 프롬프트를 관리하고 사용 통계를 확인할 수 있어요.`,
  "w-corp-genai-rag": `K-water GPT가 사규에 관한 답을 주면, 직원은 답변뿐 아니라 근거 문서도 확인할 수 있어야 했어요. 프론트엔드를 처음부터 개발하면서 챗봇·관리·커뮤니티를 별도 앱으로 구성하고, HWP·PDF 뷰어와 전처리 관리 화면을 구현했어요.

업무별 RAG 백엔드의 응답을 Vercel AI SDK가 읽을 수 있는 스트림으로 변환하는 커스텀 프로바이더를 만들었어요. 변환 로직을 화면과 분리해, 직원은 업무에 따라 백엔드가 달라져도 같은 채팅 UI에서 답변을 먼저 읽고 근거 원문을 펼쳐 확인할 수 있었어요.`,
}

const krdsImplementationNotes = `다른 팀이 안심하고 가져다 쓰려면, 전부 새로 만드는 것보다 어떤 동작을 그대로 유지할지 정하는 게 중요했어요. [krdscn/ui를 만든 이유](https://smlee.info/blog/krdscn-ui-why)에 그 결정을 정리했어요.

모달은 shadcn/ui와 Radix의 키보드 조작과 초점 복귀를 살리고, 래퍼에서 KRDS의 색과 크기를 적용했어요. 반대로 치수 체계가 다른 버튼은 직접 만들었어요. 폼에서는 입력창과 오류 문구를 연결하고, 빨간 테두리도 같은 aria-invalid 상태를 따르게 했어요. [폼 접근성 설계](https://smlee.info/blog/krdscn-ui-a11y-story)에서 자세히 볼 수 있어요.

공식 데모와 구현 화면은 여백과 배율이 달라 픽셀 비교에 적합하지 않았어요. 그래서 Playwright에 같은 상태의 화면을 캡처하는 반복 작업만 맡기고, 차이는 직접 판단했어요. 두 화면을 나란히 보고 체크박스 라벨 정렬을 고쳤고, 문서 예제와 컴포넌트 목록이 어긋나면 빌드에서 확인하도록 했어요. [시각 검증 과정](https://smlee.info/blog/krdscn-ui-proving)에 판단 기준과 수정 사례를 남겼어요.`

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
