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

그리드원 공식 홈페이지를 만들고 공개한 뒤에도 운영했어요. 방문자는 솔루션과 자료를 찾아 문의할 수 있고, 담당자는 콘텐츠를 직접 고쳐 올릴 수 있어요. 여러 웹 프로젝트에서 되풀이되는 UI는 Figma에서 설계하고 공통 컴포넌트와 디자인 토큰으로 정리했어요.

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
