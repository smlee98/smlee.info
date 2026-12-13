import type { Project } from "@/features/portfolio/types/projects"

import { EXPERIENCES } from "./experiences"
import { PROJECTS, WORK_PROJECTS } from "./projects"
import { TECH_STACK } from "./tech-stack"

export const RESUME_INTRO = `업무에 필요한 정보와 도구를 한 화면에 담는 프론트엔드 엔지니어예요. 그리드원에서 6년 넘게 업무 자동화와 생성형 AI 서비스를 만들었어요. 회사 홈페이지는 공개 이후 운영까지 직접 맡았어요.

- 서비스 개발·운영: 방문자는 솔루션을 알아보고 문의하고, 운영자는 코드 없이 콘텐츠를 고쳐 올릴 수 있게 그리드원 홈페이지를 만들었어요.
- 생성형 AI·업무 도구: K-water GPT에서 업무별 RAG 응답을 연결했어요. 직원은 한 화면에서 생성 중인 답변을 읽고 HWP·PDF 원문을 열어 근거를 확인해요.
- 디자인 시스템: 사내 공통 컴포넌트와 디자인 토큰을 설계했어요. 개인 프로젝트 [krdscn/ui](https://krdscn-ui.smlee.info)는 AI를 활용하되 접근성 기준과 공개 범위를 직접 정해 UI 항목 43종을 공개했어요.
- 화면 검증: Playwright로 KRDS 공식 데모와 구현 화면을 같은 상태에서 캡처했어요. 직접 나란히 보며 체크박스 라벨 정렬을 고쳤어요.`

const resumeGridoneStory = `그리드원에서 RPA 개발자로 시작했어요. 사내 멘토·멘티 제도로 웹을 배워 농협은행과 교보생명의 운영 포털을 퍼블리싱했어요.

국회사무처 파일럿에서 답변이 도착하는 대로 보여주는 채팅을 만들고, 사내 Automation Portal 개발에 참여했어요. 회사 홈페이지는 방문자용 화면과 운영자용 화면을 함께 만들고 공개 뒤에도 운영했어요.

K-water GPT에서는 답변을 읽던 직원이 같은 화면에서 원문을 열 수 있게 했어요. 한국지역난방공사의 문서 분석·보고서 생성 화면과 운영 콘솔, 한국가스기술공사의 RAG 챗봇·AI 회의록·비주얼 에이전트 빌더 프론트엔드를 개발했어요.`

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
          "방문자는 솔루션을 찾고 문의하고, 운영자는 코드 수정을 요청하지 않고 공지와 자료를 게시해요. Next.js로 솔루션 소개·자료실·문의 화면과 운영자용 에디터·게시판을 만들었어요. 공개 뒤 운영까지 맡았어요.",
      },
      {
        id: "gridone-ocr-viewer",
        contribution:
          "AI OCR이 문서에서 읽어 낸 내용을 확인하는 화면을 개발했어요.",
      },
    ],
  },
  {
    title: "업무 포털과 생성형 AI: 국회 파일럿에서 공공 납품까지",
    cases: [
      {
        id: "national-assembly-ai-pilot",
        contribution:
          "운영 포털을 만들던 경험을 바탕으로 생성형 AI 파일럿에 참여했어요. 브라우저에서 POST 응답 스트림을 읽어, 답변이 다 완성되기 전에도 먼저 도착한 내용을 보여줬어요.",
      },
      {
        id: "gridone-automation-portal",
        contribution:
          "그리드원 내부에서 업무 자동화 도구를 쓰는 포털을 개발했어요. 뒤이어 공공기관에 납품한 RAG 챗봇과 업무 도구의 바탕이 됐어요.",
      },
      {
        id: "w-corp-genai-rag",
        contribution:
          "직원은 생성 중인 답변과 HWP·PDF 원문을 확인하고, 운영자는 전처리 관리 화면에서 검색용 문서를 관리해요. 업무별 RAG 응답은 Vercel AI SDK 커스텀 프로바이더로 변환해 하나의 채팅 화면에 연결했어요.",
      },
      {
        id: "d-corp-custom-genai",
        contribution:
          "직원의 스트리밍 채팅·문서 분석·보고서 생성 화면과 운영자의 관리 콘솔을 나눴어요. 운영자는 콘솔에서 지식 DB와 프롬프트를 관리하고 사용 통계를 확인해요. 내부망과 외부망에 같은 코드베이스를 배포하는 서비스예요.",
      },
      {
        id: "g-corp-genai-platform",
        contribution:
          "한 플랫폼에서 문서를 찾고, 회의록을 정리하고, 업무 에이전트를 구성해요. RAG 챗봇·AI 회의록·비주얼 에이전트 빌더의 프론트엔드에 팀 공통 컴포넌트를 썼어요. 채팅은 SSE 응답을 잇는 방식으로 먼저 도착한 답변부터 보여줘요.",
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
          "그리드원 솔루션으로 한국기업데이터의 업무를 자동화하는 RPA 구축에 참여했어요.",
      },
      {
        id: "n-bank-rpa",
        contribution:
          "화면마다 메뉴와 표를 다시 익힐 필요가 없도록 공통 스크립트와 스타일로 정리했어요. Bootstrap 4와 jQuery로 대시보드·스케줄을 포함한 RPA 관리 포털 88개 화면을 퍼블리싱했어요.",
      },
      {
        id: "k-life-rpa-portal",
        contribution:
          "대시보드·간트·캘린더에서 반복되는 UI를 Pug 템플릿과 SCSS 공통 UI 킷으로 묶었어요. 이 구조로 RPA 운영 포털 100여 개 화면을 퍼블리싱했어요.",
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
  "gridone-homepage": `새 공지를 올리고 싶을 때, 운영 담당자가 개발자를 기다리지 않아도 돼요. 방문자는 필요한 정보를 찾고 바로 문의할 수 있어요.

그리드원 공식 홈페이지를 Next.js로 만들면서 두 사람에게 필요한 화면을 나눴어요. 방문자용 솔루션 소개·자료실·문의 화면, 그리고 게시물을 직접 편집하고 공개하는 운영자용 에디터·게시판이에요. 공개 이후 홈페이지 운영도 맡았어요.`,
  "g-corp-genai-platform": `국회사무처 파일럿에서는 답변을 생성하는 중에도 먼저 읽을 수 있는 채팅을 만들었어요. 한국가스기술공사에서는 문서 검색에서 회의록 정리, 업무 에이전트 구성까지 같은 플랫폼에서 할 수 있게 도구가 늘었어요.

세 도구의 프론트엔드를 맡았어요. RAG 챗봇·AI 회의록·비주얼 에이전트 빌더에서 같은 UI를 쓸 수 있도록 Next.js 모노레포의 공통 컴포넌트로 화면을 구성했어요. 채팅은 SSE로 응답 토큰을 받아 도착하는 순서대로 보여줘요. 표시한 기간은 제 프론트엔드 참여 기간이에요.`,
  "d-corp-custom-genai": `같은 문서라도 직원은 보고서를 만들거나 요약하고, 운영자는 답변에 쓰이는 지식을 관리해요. 두 역할에 같은 화면을 내어주지 않았어요.

직원용 화면에서는 답변이 오는 대로 읽고 문서에 맞는 도구를 선택해요. 운영자는 별도 콘솔에서 지식 DB와 프롬프트를 고치고 사용 통계를 확인해요. 내부망과 외부망에 같은 코드베이스를 배포하는 서비스에서 두 역할의 화면을 맡았어요.`,
  "w-corp-genai-rag": `사규에 관한 답을 읽다가 근거를 확인하려고 다른 화면으로 갈 필요가 없어요. K-water GPT에서 답변 바로 옆에 HWP·PDF 원문을 여는 뷰어를 만들었어요.

프론트엔드를 처음부터 개발하며 챗봇·관리·커뮤니티를 별도 앱으로 나누고, 검색에 쓰이는 문서의 전처리 관리 화면을 만들었어요. 업무별 RAG 응답은 커스텀 프로바이더에서 Vercel AI SDK가 읽을 수 있는 스트림으로 바꿨어요. 변환 로직을 화면과 분리하면 백엔드가 달라져도 직원은 같은 채팅 화면에서 답변을 먼저 읽을 수 있어요.`,
}

const krdsImplementationNotes = `모달을 닫으면 초점이 열기 버튼으로 돌아와야 해요. 이미 잘 동작하는 부분까지 다시 만들지는 않았어요. shadcn/ui와 Radix의 키보드 조작·초점 복귀를 유지하고, 래퍼에서 KRDS 색과 크기를 적용했어요. 치수 체계가 다른 버튼은 직접 만들었어요. [어떤 동작을 남겼는지](https://smlee.info/blog/krdscn-ui-why)

오류를 빨간 테두리만 보고 알아야 해선 안 돼요. 입력창에 오류 문구를 연결하고 테두리도 같은 aria-invalid 상태를 따르게 했어요. [폼 오류를 전하는 방법](https://smlee.info/blog/krdscn-ui-a11y-story)

공식 데모와 구현 화면은 여백과 배율부터 달랐어요. Playwright로 같은 상태를 캡처하고, 차이는 직접 판단했어요. 두 화면을 나란히 두고 체크박스 라벨 정렬을 고쳤어요. 문서 예제와 컴포넌트 목록이 어긋나면 빌드에서 확인하도록 했어요. [두 화면을 비교한 과정](https://smlee.info/blog/krdscn-ui-proving)`

const portfolioCaptions: Partial<Record<string, string>> = {
  "/images/projects/g-corp-genai-platform/01.webp":
    "분류를 골라 문서 검색을 시작해요",
  "/images/projects/g-corp-genai-platform/02.webp":
    "업무에 맞는 에이전트를 찾아요",
  "/images/projects/g-corp-genai-platform/04.webp":
    "검색에 쓰이는 문서와 폴더를 관리해요",
  "/images/projects/d-corp-custom-genai/01.webp":
    "지식 검색과 AI 도구를 한곳에서 찾아요",
  "/images/projects/d-corp-custom-genai/03.webp": "문서에서 보고서를 만들어요",
  "/images/projects/d-corp-custom-genai/04.webp":
    "문서에 맞는 요약 방식을 골라요",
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
