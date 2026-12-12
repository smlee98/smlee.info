import type { Project } from "../types/projects"

export const WORK_PROJECT_CLIENTS = {
  "kibo-rpa": "기술보증기금",
  "ked-rpa": "한국기업데이터",
  "n-bank-rpa": "농협은행",
  "k-life-rpa-portal": "교보생명",
  "w-corp-genai-rag": "한국수자원공사",
  "d-corp-custom-genai": "한국지역난방공사",
  "g-corp-genai-platform": "한국가스기술공사",
} as const

export const RPA_START_STORY =
  "그리드원에서 RPA 개발자로 시작해 사내 솔루션으로 기술보증기금과 한국기업데이터의 업무 자동화 프로젝트에 참여했어요."

export const WEB_PUBLISHING_STORY =
  "사내 멘토·멘티 제도를 통해 웹 개발에 흥미가 생겼고, 사내에서 좋은 평가를 받아 웹 퍼블리싱을 맡게 됐어요. 농협은행과 교보생명의 RPA 운영 포털에서는 자동화 작업을 확인하고 관리하는 화면을 만들었어요."

export const RPA_TO_WEB_STORY = `${RPA_START_STORY} ${WEB_PUBLISHING_STORY}`

export const RAG_CAREER_STAGES = {
  pilot:
    "2023년 국회사무처 파일럿에 참여하며 생성 중인 답변을 보여주는 스트리밍 채팅을 접했어요. 이후 개발한 사내 Automation Portal은 공공기관의 RAG 챗봇과 업무 도구를 담는 포털의 전신이 됐어요.",
  delivery:
    "한국수자원공사의 RAG 기반 K-water GPT에서는 업무별 RAG 백엔드를 같은 채팅 화면에 연결하고, 답변의 근거인 HWP·PDF 원문을 확인하는 뷰어를 만들었어요. 한국지역난방공사에서는 문서 분석·보고서 생성 화면과 지식 DB·프롬프트를 관리하는 운영 콘솔까지 구현했어요.",
  platform:
    "그리드원에서 마지막으로 참여한 한국가스기술공사 프로젝트에서는 RAG 챗봇에 더해 AI 회의록과 비주얼 에이전트 빌더 화면을 개발했어요. 하나의 채팅 화면에서 출발해, 문서를 찾고 회의를 정리하고 업무 에이전트를 구성하는 AI 플랫폼까지 다루게 됐어요.",
} as const

export const RAG_CAREER_STORY = Object.values(RAG_CAREER_STAGES).join(" ")

export const PROJECTS: Project[] = [
  {
    id: "krdscn-ui",
    title: "krdscn/ui",
    period: {
      start: "2026.05",
    },
    link: "https://krdscn-ui.smlee.info",
    github: "https://github.com/krdscn-ui/ui",
    skills: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Radix UI",
      "shadcn/ui",
      "Playwright",
    ],
    description: `공공 프로젝트마다 대한민국 정부 디자인 시스템(KRDS)의 같은 화면을 다시 만들 필요가 없도록, 바로 설치해 쓰는 컴포넌트 라이브러리를 만들었어요. 혼자 방향을 정하고 공개까지 이끈 프로젝트 중에서 AI를 가장 적극적으로 활용한 작업이에요.

AI를 활용하면서도 어떤 접근성 동작을 기본으로 제공하고 무엇을 기준으로 검증할지는 직접 정했어요. 예제와 컴포넌트 목록이 어긋나면 빌드에서 드러나게 했고, 공식 데모와 구현 화면의 차이는 직접 확인했어요.

이렇게 shadcn/ui 방식으로 설치 가능한 UI 항목 43종을 공개했어요. [레지스트리 소스](https://github.com/krdscn-ui/ui/tree/9df01671b462930ae6eedfe0aae73c4a26822dc5/registry/krds/ui)에서 확인할 수 있어요.`,
    isExpanded: true,
  },
  {
    id: "smlee-info",
    title: "smlee.info",
    period: {
      start: "2026.07",
    },
    link: "https://smlee.info",
    github: "https://github.com/smlee98/smlee.info",
    skills: ["Next.js", "React", "Tailwind CSS", "shadcn/ui", "MDX"],
    description:
      "지금 보고 계신 포트폴리오예요. 소개 페이지 하나로 끝내지 않고 하나의 제품처럼 만들었어요 — 만든 컴포넌트를 남이 가져다 쓸 수 있는 레지스트리, 글을 쓰는 MDX 블로그, 링크를 공유하면 미리보기 이미지가 자동으로 만들어지는 것까지 직접 구현했어요.",
    isExpanded: true,
  },
]

export const WORK_PROJECTS: Project[] = [
  {
    id: "g-corp-genai-platform",
    title: `${WORK_PROJECT_CLIENTS["g-corp-genai-platform"]} 생성형 AI 플랫폼 구축`,
    period: {
      start: "2026.06",
      end: "2026.08",
    },
    skills: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "assistant-ui",
      "Vercel AI SDK",
      "Turborepo",
    ],
    description: `문서를 검색할 때와 회의록을 정리할 때 하는 일은 달라요. 한 플랫폼 안에서 도구를 바꿔도 새 화면에 매번 적응할 필요가 없도록, 공통 디자인 시스템을 사용했어요.

저는 Next.js 모노레포에서 RAG 챗봇, AI 회의록, 비주얼 에이전트 빌더 화면을 개발했어요. 채팅에서는 SSE로 받은 응답을 바로 표시해 답변이 완성되기 전에도 읽을 수 있게 했어요. 표시한 기간은 제가 프론트엔드 개발에 참여한 기간이에요.`,
    previews: [
      {
        src: "/images/projects/g-corp-genai-platform/01.webp",
        alt: "서비스 홈 — 카테고리 기반 RAG 검색과 에이전트 팜",
        caption: "서비스 홈",
      },
      {
        src: "/images/projects/g-corp-genai-platform/02.webp",
        alt: "에이전트 팜 — 업무 자동화 에이전트 목록",
        caption: "에이전트 팜",
      },
      {
        src: "/images/projects/g-corp-genai-platform/03.webp",
        alt: "시스템 대시보드 — CPU·메모리·네트워크 등 자원 모니터링",
        caption: "시스템 대시보드",
      },
      {
        src: "/images/projects/g-corp-genai-platform/04.webp",
        alt: "지식 DB — 문서 임베딩·폴더 관리",
        caption: "지식 DB 관리",
      },
    ],
    isExpanded: true,
  },
  {
    id: "d-corp-custom-genai",
    title: `${WORK_PROJECT_CLIENTS["d-corp-custom-genai"]} 맞춤형 생성형 AI 구축`,
    period: {
      start: "2025.05",
      end: "2025.11",
    },
    skills: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "assistant-ui",
      "Vercel AI SDK",
    ],
    description: `문서에서 답을 찾는 직원과, 답변에 쓰이는 지식을 관리하는 운영자에게는 서로 다른 화면이 필요해요.

직원용 화면에는 스트리밍 채팅과 문서 분석·보고서 생성 도구를, 별도의 운영 콘솔에는 지식 DB·프롬프트·사용 통계 관리 기능을 구현했어요. 하나의 코드베이스를 내부망과 외부망에 배포하는 서비스에서 프론트엔드를 맡았어요.`,
    previews: [
      {
        src: "/images/projects/d-corp-custom-genai/01.webp",
        alt: "서비스 홈 — 지식 카테고리 기반 RAG 검색과 AI 서비스존",
        caption: "서비스 홈",
      },
      {
        src: "/images/projects/d-corp-custom-genai/02.webp",
        alt: "코드 생성 — Python·VBA·Java·C 언어 선택과 요구사항 입력",
        caption: "코드 생성",
      },
      {
        src: "/images/projects/d-corp-custom-genai/03.webp",
        alt: "보고서 생성 — 유형 선택과 원문 기반 보고서 작성",
        caption: "보고서 생성",
      },
      {
        src: "/images/projects/d-corp-custom-genai/04.webp",
        alt: "요약 — 개조식/서술식 문서 요약",
        caption: "요약",
      },
    ],
  },
  {
    id: "w-corp-genai-rag",
    title: `${WORK_PROJECT_CLIENTS["w-corp-genai-rag"]} 업무용 생성형 AI RAG 서비스 구축`,
    period: {
      start: "2024.07",
      end: "2025.02",
    },
    skills: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "Vercel AI SDK",
      "Turborepo",
    ],
    description: `업무용 AI가 사규에 관한 답을 줬을 때, 직원은 그 근거인 원문도 확인할 수 있어야 해요. K-water GPT에서는 답변을 생성 중에도 읽을 수 있는 채팅 화면과 HWP·PDF 문서 뷰어를 개발했어요.

업무마다 다른 RAG 백엔드는 Vercel AI SDK 커스텀 프로바이더를 통해 같은 채팅 UI에 연결했어요. 챗봇·관리·커뮤니티 앱을 나눠 구성하고, 운영자가 원문을 검색에 활용할 수 있도록 문서 전처리 관리 화면도 구현했어요.`,
    previews: [
      {
        src: "/images/projects/w-corp-genai-rag/01.webp",
        alt: "서비스 홈 — 업무 지식 질의 입력과 GPT 서비스존",
        caption: "서비스 홈",
      },
      {
        src: "/images/projects/w-corp-genai-rag/02.webp",
        alt: "업무 지식 RAG 챗봇 — 사규·기준 질의와 추천 질문",
        caption: "업무 지식 RAG 챗봇",
      },
      {
        src: "/images/projects/w-corp-genai-rag/03.webp",
        alt: "RAG 챗봇 실제 질의응답 — 사규 질문에 대한 문서 기반 답변과 출처",
        caption: "RAG 질의응답",
      },
      {
        src: "/images/projects/w-corp-genai-rag/04.webp",
        alt: "보고서 생성 — 원본 데이터 기반 보고서 작성",
        caption: "보고서 생성",
      },
    ],
  },
  {
    id: "gridone-homepage",
    title: "그리드원 공식 홈페이지 개발·운영",
    period: {
      start: "2024.03",
      end: "2026.08",
    },
    link: "https://www.gridone.co.kr",
    skills: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Prisma",
      "Framer Motion",
    ],
    description: `새 소식 하나를 올릴 때마다 개발자가 코드를 수정해야 할까요? 그리드원 공식 홈페이지를 Next.js로 개발하고 공개 이후 운영도 직접 맡았어요. 방문자만큼이나 내용을 계속 갱신하는 운영자도 이 사이트의 사용자라고 봤어요.

방문자는 솔루션 소개에서 자료실과 문의로 이어갈 수 있게 했고, 운영자는 관리자 에디터와 게시판에서 개발자에게 수정 요청을 하지 않고도 콘텐츠를 편집하고 게시물을 관리할 수 있게 했어요. 표시한 기간은 제가 개발과 운영을 맡았던 기간이에요.`,
    previews: [
      {
        src: "/images/projects/gridone-homepage/01.webp",
        alt: "메인 홈 — AI 에이전트 포지셔닝 히어로와 키워드",
        caption: "메인 홈",
      },
      {
        src: "/images/projects/gridone-homepage/02.webp",
        alt: "20년의 기술 적층 — 요소 기술을 쌓아 올린 계단형 그래프",
        caption: "기술 적층 섹션",
      },
      {
        src: "/images/projects/gridone-homepage/03.webp",
        alt: "그리드원 솔루션 아키텍처 — AI 에이전트 기반 블록 구성",
        caption: "솔루션 아키텍처",
      },
      {
        src: "/images/projects/gridone-homepage/04.webp",
        alt: "AI 에이전트 서비스 GO;DO 소개 페이지",
        caption: "GO;DO 소개",
      },
    ],
    isExpanded: true,
  },
  {
    id: "gridone-automation-portal",
    title: "그리드원 Automation Portal 개발",
    period: { start: "2023.05", end: "2024.03" },
    skills: [],
    description:
      "사내 업무 자동화 포털의 프론트엔드를 개발했어요. 당시에는 업무 자동화 포털이었지만, 이후 한국수자원공사, 한국지역난방공사, 한국가스기술공사 등에서 RAG 챗봇과 업무 도구를 제공하는 포털의 전신이 됐어요.",
  },
  {
    id: "national-assembly-ai-pilot",
    title: "국회사무처 생성형 AI 파일럿",
    period: { start: "2023.03", end: "2023.03" },
    skills: ["SSE"],
    description:
      "국회사무처 생성형 AI 파일럿의 프론트엔드 개발에 참여했어요. 프로젝트에서는 POST 요청으로 받은 SSE 응답을 fetch로 읽어, 답변이 생성되는 동안 채팅 화면에 내용이 이어지도록 했어요.",
  },
  {
    id: "gridone-ocr-viewer",
    title: "그리드원 OCR Viewer 개발",
    period: { start: "2023.01", end: "2023.03" },
    link: "https://www.gridone.co.kr/solution/ai",
    skills: [],
    description:
      "문서를 인식해 업무 데이터를 추출하는 AI OCR의 뷰어 화면을 개발했어요. OCR 엔진이 인식한 결과를 사용자가 화면에서 확인할 수 있도록 하는 프론트엔드 작업이었어요.",
  },
  {
    id: "k-life-rpa-portal",
    title: `${WORK_PROJECT_CLIENTS["k-life-rpa-portal"]} RPA 포털 시스템 구축`,
    period: {
      start: "2022.07",
      end: "2022.09",
    },
    skills: ["Pug", "SCSS", "Bootstrap", "Parcel", "jQuery", "Chart.js"],
    description:
      "RPA 운영 포털 100여 개 화면의 퍼블리싱을 담당했어요. Pug 템플릿의 믹스인과 상속으로 화면을 컴포넌트화하고, Bootstrap 5를 SCSS로 커스터마이즈해 공통 UI 킷을 만들었어요. 라이트/다크/자동 3단 다크 모드와 차트·간트·캘린더 같은 대시보드형 컴포넌트까지 마크업 단계에서 구현했어요.",
    previews: [
      {
        src: "/images/projects/k-life-rpa-portal/01.webp",
        alt: "포털 홈 — 현황판·업무함·RPA 소개·공지사항",
        caption: "포털 홈",
      },
      {
        src: "/images/projects/k-life-rpa-portal/02.webp",
        alt: "RPA 운영 대시보드 — 업무 현황과 실시간 업무 목록",
        caption: "운영 대시보드",
      },
      {
        src: "/images/projects/k-life-rpa-portal/03.webp",
        alt: "기간별 스케줄 그래프 — 로봇별 실행 일정 간트 차트",
        caption: "기간별 스케줄 그래프",
      },
      {
        src: "/images/projects/k-life-rpa-portal/04.webp",
        alt: "봇 효율성 모니터링 — 시간대별 가동 현황 막대 차트",
        caption: "봇 효율성 모니터링",
      },
    ],
  },
  {
    id: "n-bank-rpa",
    title: `${WORK_PROJECT_CLIENTS["n-bank-rpa"]} RPA 솔루션 추가 개발`,
    period: {
      start: "2021.09",
      end: "2022.01",
    },
    skills: ["HTML", "CSS", "jQuery", "Bootstrap", "Chart.js"],
    description:
      "RPA 관리 포털 88개 화면의 퍼블리싱을 담당했어요. Bootstrap 4와 jQuery 기반으로 대시보드·모니터링·스케줄 간트·게시판 화면을 마크업했고, 공통 내비게이션과 데이터 테이블처럼 반복되는 패턴을 공통 스크립트·스타일로 정리해 화면 간 일관성을 유지했어요.",
    previews: [
      {
        src: "/images/projects/n-bank-rpa/01.webp",
        alt: "포털 홈 — 처리시간 요약·과제 업무·RPA 과제제안 절차",
        caption: "포털 홈",
      },
      {
        src: "/images/projects/n-bank-rpa/02.webp",
        alt: "관리자 대시보드 — 스케줄·자원 사용률·성과관리 위젯",
        caption: "관리자 대시보드",
      },
      {
        src: "/images/projects/n-bank-rpa/03.webp",
        alt: "일별 스케줄 그래프 — 로봇별 구동 시간 간트 차트",
        caption: "일별 스케줄 그래프",
      },
      {
        src: "/images/projects/n-bank-rpa/04.webp",
        alt: "성과관리 — RPA 적용효과와 ROI 재무 지표 표",
        caption: "성과 관리",
      },
    ],
  },
  {
    id: "ked-rpa",
    title: `${WORK_PROJECT_CLIENTS["ked-rpa"]} RPA 구축`,
    period: { start: "2021.01", end: "2021.07" },
    skills: ["RPA"],
    description:
      "그리드원 사내 RPA 솔루션을 활용한 한국기업데이터의 업무 자동화 구축에 RPA 개발자로 참여했어요.",
  },
  {
    id: "kibo-rpa",
    title: `${WORK_PROJECT_CLIENTS["kibo-rpa"]} 업무자동화 사업`,
    period: { start: "2020.05", end: "2020.11" },
    skills: ["RPA"],
    description:
      "입사 초기에 기술보증기금의 업무 자동화 사업에 RPA 개발자로 참여했어요. 그리드원의 RPA 솔루션을 활용해 반복 업무를 자동화하는 프로젝트였어요.",
  },
]
