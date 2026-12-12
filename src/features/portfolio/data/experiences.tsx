import { CodeXmlIcon } from "lucide-react"

import type { Experience } from "@/features/portfolio/types/experiences"

import { RAG_CAREER_STAGES, RPA_TO_WEB_STORY } from "./projects"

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
        description: `${RPA_TO_WEB_STORY}

${RAG_CAREER_STAGES.pilot}

그리드원 공식 홈페이지는 개발부터 공개 이후 운영까지 직접 맡았어요. 방문자가 솔루션과 자료를 찾아 문의하는 화면과, 담당자가 콘텐츠를 직접 고치고 게시하는 화면을 함께 만들었어요. 여러 웹 프로젝트에서 반복되는 UI는 Figma 설계와 공통 컴포넌트·디자인 토큰으로 정리했어요.

${RAG_CAREER_STAGES.delivery}

${RAG_CAREER_STAGES.platform}`,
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
