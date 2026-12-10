import type { Project } from "../types/projects"

export const WORK_PROJECT_CLIENTS = {
  "n-bank-rpa": "농협은행",
  "k-life-rpa-portal": "교보생명",
  "w-corp-genai-rag": "한국수자원공사",
  "d-corp-custom-genai": "한국지역난방공사",
  "g-corp-genai-platform": "한국가스기술공사",
} as const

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
    description: `공공 프로젝트마다 KRDS(대한민국 정부 디자인 시스템) 가이드를 보며 같은 화면을 다시 만드는 대신, 코드로 바로 가져다 쓸 수 있게 만들고 싶었어요.

그래서 shadcn/ui 방식으로 설치할 수 있는 KRDS 컴포넌트를 구현했어요. 키보드 포커스와 오류 메시지 같은 접근성 동작을 기본으로 제공하고, 예제와 컴포넌트 목록이 어긋나면 빌드에서 발견할 수 있도록 했어요. 공식 KRDS Storybook과는 Playwright로 화면을 나란히 캡처해 비교했어요.

설치 가능한 UI 항목 43종은 [레지스트리 소스](https://github.com/krdscn-ui/ui/tree/9df01671b462930ae6eedfe0aae73c4a26822dc5/registry/krds/ui)에서 확인할 수 있어요.`,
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
    description: `여러 생성형 AI 서비스를 한곳에서 이용할 수 있는 업무 플랫폼이에요. 표시한 기간은 제가 프론트엔드 개발에 참여한 기간이에요.

공통 디자인 시스템을 쓰는 Next.js 모노레포에서 RAG 챗봇, AI 회의록, 비주얼 에이전트 빌더 화면을 개발했어요. 채팅에서는 SSE로 받은 응답을 도착하는 대로 화면에 표시하도록 구현했어요.`,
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
    description: `사내 문서를 바탕으로 질문에 답하고 보고서 작성을 돕는 생성형 AI 서비스예요. 같은 코드베이스를 내부망과 외부망에 배포하는 구조에서 프론트엔드를 맡았어요.

RAG 챗봇과 문서 분석·보고서 생성 화면을 만들고, 지식 DB·프롬프트·통계를 관리하는 콘솔을 구현했어요. 채팅에선 백엔드의 SSE 응답을 화면에 연결해 답변이 만들어지는 과정을 볼 수 있게 했어요.`,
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
    description:
      "업무 문서를 근거로 답하는 기업용 생성형 AI RAG 서비스의 프론트엔드를 개발했어요. 모노레포에서 챗봇·관리·커뮤니티 앱을 나눠 구성했고, 업무 도메인별 RAG 백엔드를 Vercel AI SDK 커스텀 프로바이더로 추상화해 스트리밍 채팅 UI에 연결했어요. HWP·PDF 뷰어와 문서 전처리 관리 화면 등 문서 중심 기능을 폭넓게 다뤘어요.",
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
    title: "그리드원 홈페이지 개발",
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
    description:
      "그리드원 공식 홈페이지를 개발하고 운영했어요. AI 에이전트·솔루션 소개부터 회사 소개·자료실·문의까지 이어지는 사이트를 Next.js로 만들었고, 콘텐츠를 직접 관리하는 관리자 화면(에디터·게시판)도 함께 구현했어요. 표시한 기간은 제가 개발·운영을 맡았던 기간이에요.",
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
]
