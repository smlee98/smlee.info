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
  "그리드원에서 RPA 개발자로 시작했어요. 기술보증기금과 한국기업데이터 프로젝트에 참여해 사내 RPA 솔루션으로 반복 업무를 자동화했어요."

export const WEB_PUBLISHING_STORY =
  "사내 멘토·멘티 제도로 웹 개발을 배웠어요. 사내에서 좋은 평가를 받아 웹 퍼블리싱을 맡았고, 농협은행과 교보생명의 포털에서 자동화 작업을 확인하고 관리하는 화면을 만들었어요."

export const RPA_TO_WEB_STORY = `${RPA_START_STORY} ${WEB_PUBLISHING_STORY}`

export const RAG_CAREER_STAGES = {
  pilot:
    "2023년 국회사무처 파일럿에서 답변을 만들어지는 대로 읽는 스트리밍 채팅을 처음 다뤘어요. 이후 만든 사내 Automation Portal은 공공기관에 제공한 RAG 챗봇과 업무 도구의 바탕이 됐어요.",
  delivery:
    "한국수자원공사의 K-water GPT에서는 업무마다 다른 RAG 백엔드를 같은 채팅 화면에 연결했어요. 직원이 답변의 근거인 HWP·PDF 원문을 열어볼 수 있게 했어요. 한국지역난방공사에서는 직원용 문서 분석·보고서 생성 화면과 지식 DB·프롬프트 관리 화면을 만들었어요.",
  platform:
    "그리드원에서 마지막으로 참여한 한국가스기술공사 프로젝트에서는 문서를 찾는 RAG 챗봇에 더해 AI 회의록과 비주얼 에이전트 빌더 화면을 만들었어요. 답변을 읽는 화면에서, 다음 업무까지 이어가는 플랫폼으로 개발 범위를 넓혔어요.",
} as const

export const RAG_CAREER_STORY = Object.values(RAG_CAREER_STAGES).join(" ")

export const PROJECTS: Project[] = [
  {
    id: "daymark",
    title: "Daymark",
    period: {
      start: "2026.08",
    },
    github: "https://github.com/smlee98/daymark",
    logo: "/images/projects/daymark/symbol.svg",
    skills: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "FastAPI",
      "PostgreSQL",
      "Playwright",
    ],
    description: `할 일을 끝내고 업무일지를 쓸 때, 방금 처리한 내용을 다시 입력해야 했어요. Daymark에서는 완료한 할 일이나 해결한 이슈에서 바로 일지 초안을 열 수 있어요. 원본과의 연결은 남기고, 일지를 누구에게 보여 줄지는 따로 정해요.

사내에서 쓰던 업무 기록 도구를 개인과 팀이 독립적으로 설치해 쓸 수 있도록 다시 설계했어요. 같은 할 일을 칸반에서는 상태별로, 캘린더에서는 일정별로 볼 수 있게 했어요. 화면 설계부터 프론트엔드, API, 데이터베이스까지 혼자 맡았어요.`,
    previews: [
      {
        src: "/images/projects/daymark/home.png",
        alt: "오늘 할 일과 마감 일정, 진행 중인 이슈를 나란히 보여 주는 업무 홈",
        caption: "업무 홈",
      },
      {
        src: "/images/projects/daymark/kanban.png",
        alt: "할 일을 미시작, 진행 중, 완료로 나눈 칸반 보드",
        caption: "할 일 · 칸반",
      },
      {
        src: "/images/projects/daymark/schedule.png",
        alt: "여러 날에 걸친 업무를 막대로 표시한 월간 캘린더",
        caption: "할 일 · 캘린더",
      },
      {
        src: "/images/projects/daymark/project.png",
        alt: "모바일 결제 개선 프로젝트의 열린 이슈와 마감 일정, 최근 활동",
        caption: "프로젝트 개요",
      },
      {
        src: "/images/projects/daymark/search.png",
        alt: "다크 모드에서 결제를 검색한 업무일지, 이슈, 할 일 결과",
        caption: "공간 검색",
      },
    ],
    isExpanded: true,
  },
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
    description: `같은 공공 UI를 팀마다 다시 만들지 않도록, 대한민국 정부 디자인 시스템(KRDS)을 설치해서 쓰는 라이브러리로 만들었어요. 혼자 설계부터 공개까지 맡은 프로젝트 중 AI를 가장 적극적으로 활용했어요.

키보드 조작처럼 기본으로 지켜야 할 동작과 검증 기준은 직접 정했어요. 예제와 컴포넌트 목록이 어긋나면 빌드로 알아차릴 수 있게 했고, 공식 데모와 만든 화면은 직접 나란히 봤어요.

이 기준으로 shadcn/ui 방식으로 설치 가능한 UI 항목 43종을 공개했어요. [레지스트리 소스](https://github.com/krdscn-ui/ui/tree/9df01671b462930ae6eedfe0aae73c4a26822dc5/registry/krds/ui)에서 확인할 수 있어요.`,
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
      "지금 보고 계신 사이트예요. 제가 만든 컴포넌트는 레지스트리에서 가져다 쓸 수 있고, 작업 과정은 MDX 블로그에 남겨요. 글을 공유할 때 제목이 담긴 미리보기 이미지도 자동으로 만들어져요.",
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
    description: `문서를 찾다가 회의록을 정리할 때, 도구는 바뀌어도 화면을 새로 익힐 필요는 없어요. 팀의 공통 디자인 시스템으로 RAG 챗봇, AI 회의록, 비주얼 에이전트 빌더 화면을 만들었어요.

Next.js 모노레포에서 프론트엔드를 맡았어요. 채팅에서는 SSE로 받은 응답을 바로 이어 붙여 답변 전체를 기다리지 않고 읽을 수 있게 했어요. 표시한 기간은 제가 프론트엔드 개발에 참여한 기간이에요.`,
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
    description: `직원은 문서에서 답을 찾아 보고서를 만들고, 운영자는 그 답에 쓰이는 자료를 관리해요. 하는 일이 달라 화면도 나눴어요.

직원용 화면에는 스트리밍 채팅과 문서 분석·보고서 생성 도구를 넣었어요. 운영자는 별도 콘솔에서 지식 DB와 프롬프트를 관리하고 사용 통계를 볼 수 있어요. 하나의 코드베이스를 내부망과 외부망에 배포하는 서비스에서 프론트엔드를 맡았어요.`,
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
    description: `AI가 사규에 대해 답하면, 직원은 근거가 된 문장도 확인해야 해요. K-water GPT에서는 답변을 읽다가 HWP·PDF 원문을 바로 열 수 있도록 채팅 화면과 문서 뷰어를 만들었어요.

업무마다 다른 RAG 백엔드 응답은 Vercel AI SDK 커스텀 프로바이더로 변환해 같은 화면에 연결했어요. 답변은 만들어지는 대로 읽을 수 있어요. 챗봇·관리·커뮤니티를 별도 앱으로 나누고, 운영자가 검색에 쓸 문서를 준비하는 전처리 관리 화면도 만들었어요.`,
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
    description: `공지 하나는 담당자가 직접 올릴 수 있어야 해요. 그리드원 공식 홈페이지를 Next.js로 만들면서 방문자 화면과 운영자 화면을 함께 개발했어요.

방문자는 솔루션을 살피고 자료를 찾거나 문의할 수 있어요. 운영자는 관리자 편집기와 게시판에서 개발자에게 부탁하지 않고 내용을 고쳐 올릴 수 있어요. 공개 이후에도 직접 운영했고, 표시한 기간은 개발과 운영을 맡았던 기간이에요.`,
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
      "사내 업무 자동화 포털의 프론트엔드를 맡았어요. 여기서 만든 포털은 이후 한국수자원공사, 한국지역난방공사, 한국가스기술공사에 RAG 챗봇과 업무 도구를 제공하는 포털의 바탕이 됐어요.",
  },
  {
    id: "national-assembly-ai-pilot",
    title: "국회사무처 생성형 AI 파일럿",
    period: { start: "2023.03", end: "2023.03" },
    skills: ["SSE"],
    description:
      "답변이 다 만들어질 때까지 기다리지 않고 읽는 채팅 화면을 만들었어요. 국회사무처 파일럿의 프론트엔드에 참여해, POST 요청의 SSE 응답을 fetch로 읽고 받은 내용을 화면에 이어 붙였어요.",
  },
  {
    id: "gridone-ocr-viewer",
    title: "그리드원 OCR Viewer 개발",
    period: { start: "2023.01", end: "2023.03" },
    link: "https://www.gridone.co.kr/solution/ai",
    skills: [],
    description:
      "문서에서 어떤 정보가 추출됐는지 확인할 수 있도록, AI OCR 엔진의 인식 결과를 보여주는 뷰어를 개발했어요.",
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
      "교보생명 RPA 운영 포털 100여 개 화면을 퍼블리싱했어요. 차트와 일정표, 캘린더를 새 화면마다 만들지 않도록 Pug 믹스인과 상속으로 나눴어요. Bootstrap 5와 SCSS로 공통 UI 킷을 만들고, 밝게·어둡게·시스템 설정 따르기를 선택할 수 있게 했어요.",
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
      "농협은행 RPA 관리 포털 88개 화면을 퍼블리싱했어요. 담당자가 작업 상태를 살피고 실행 일정을 볼 수 있도록 Bootstrap 4와 jQuery로 대시보드, 모니터링, 간트 차트, 게시판을 만들었어요. 메뉴와 표는 공통 스크립트와 스타일로 정리해 화면이 달라도 쓰는 법이 같게 했어요.",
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
      "한국기업데이터의 업무 자동화 프로젝트에 RPA 개발자로 참여했어요. 그리드원의 사내 RPA 솔루션으로 반복 업무를 자동화하는 작업을 맡았어요.",
  },
  {
    id: "kibo-rpa",
    title: `${WORK_PROJECT_CLIENTS["kibo-rpa"]} 업무자동화 사업`,
    period: { start: "2020.05", end: "2020.11" },
    skills: ["RPA"],
    description:
      "입사 초기에 기술보증기금의 업무 자동화 사업에 RPA 개발자로 참여했어요. 그리드원의 RPA 솔루션으로 반복 업무를 자동화하는 프로젝트였어요.",
  },
]
