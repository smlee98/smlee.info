import {
  BriefcaseBusinessIcon,
  CodeXmlIcon,
  LayersIcon,
  MessagesSquareIcon,
} from "lucide-react"

export const CORE_COMPETENCIES = [
  {
    title: "프론트엔드 엔지니어링",
    description:
      "React·Next.js·TypeScript로 화면을 만들고, 반복되는 UI를 공통 컴포넌트로 나눠 다음 기능에서도 재사용할 수 있게 해요.",
    example: "smlee.info",
    href: "#projects",
    Icon: CodeXmlIcon,
  },
  {
    title: "기업용 웹·업무 자동화",
    description:
      "RPA 운영 포털의 복잡한 화면을 템플릿과 공통 UI로 정리해, 담당자가 같은 방식으로 업무와 데이터를 확인할 수 있게 해요.",
    example: "RPA 운영 포털",
    href: "#work-projects",
    Icon: BriefcaseBusinessIcon,
  },
  {
    title: "생성형 AI 인터페이스",
    description:
      "업무 문서를 근거로 답하는 챗봇의 화면을 만들고, 답변이 생성되는 대로 읽을 수 있게 서버의 SSE 스트림을 채팅 화면에 연결해요.",
    example: "생성형 AI 챗봇",
    href: "#work-projects",
    Icon: MessagesSquareIcon,
  },
  {
    title: "디자인 시스템",
    description:
      "화면마다 반복되는 결정을 디자인 토큰과 공통 컴포넌트에 담고, 키보드 조작 같은 접근성 동작을 기본으로 제공해요.",
    example: "krdscn/ui",
    href: "#projects",
    Icon: LayersIcon,
  },
]
