import { CodeXmlIcon } from "lucide-react"

import type { Experience } from "@/features/portfolio/types/experiences"

import { WORK_PROJECT_CLIENTS } from "./projects"

export const EXPERIENCES: Experience[] = [
  {
    id: "gridone",
    companyName: "(주)그리드원",
    companyWebsite: "https://www.gridone.co.kr",
    location: "서울",
    positions: [
      {
        id: "1",
        title: "대리 / Frontend Engineer",
        employmentPeriod: {
          exactDates: { start: "2020-03-02", end: "2026-08-21" },
        },
        employmentType: "Full-time",
        icon: <CodeXmlIcon />,
        description: `그리드원에서 기업과 공공기관이 사용하는 RPA 포털과 생성형 AI 서비스의 화면을 만들었어요. 여러 화면에서 반복되는 요소는 공통 컴포넌트로 정리하고, 공식 홈페이지는 개발부터 운영까지 맡았어요.

- 기업용 웹·업무 자동화: ${WORK_PROJECT_CLIENTS["n-bank-rpa"]}·${WORK_PROJECT_CLIENTS["k-life-rpa-portal"]} RPA 포털의 대시보드, 데이터 테이블, 간트 차트 등 퍼블리싱
- 생성형 AI: ${WORK_PROJECT_CLIENTS["w-corp-genai-rag"]}·${WORK_PROJECT_CLIENTS["d-corp-custom-genai"]}·${WORK_PROJECT_CLIENTS["g-corp-genai-platform"]} 프로젝트의 RAG 챗봇 및 스트리밍 UI 개발, 문서·지식 관리 화면 구현, AI 에이전트 솔루션 설계 및 개발 참여
- UI/UX·디자인 시스템: Figma 기반 화면 설계, 사내 공통 컴포넌트와 디자인 토큰 설계
- 서비스 개발·운영: 그리드원 공식 홈페이지 및 콘텐츠 관리 화면 개발·운영`,
        skills: [
          "React",
          "Next.js",
          "TypeScript",
          "Design System",
          "Node.js",
          "Fastify",
          "AI Agent",
        ],
        isExpanded: true,
      },
    ],
  },
]
