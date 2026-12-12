import {
  BriefcaseBusinessIcon,
  CodeXmlIcon,
  LayersIcon,
  MessagesSquareIcon,
} from "lucide-react"

export const CORE_COMPETENCIES = [
  {
    title: "서비스 개발·운영",
    description:
      "그리드원 공식 홈페이지를 Next.js로 개발하고 운영했어요. 방문자가 솔루션과 자료를 찾는 화면부터, 담당자가 코드 수정 없이 콘텐츠를 갱신하는 관리자 화면까지 만들었어요.",
    example: "그리드원 공식 홈페이지",
    href: "#work-projects",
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
    title: "AI 활용·디자인 시스템",
    description:
      "krdscn/ui를 혼자 이끌며 AI를 적극 활용했어요. 유지할 접근성 동작과 공개 전 검증 기준은 직접 정했고, 설치 가능한 KRDS UI 43종을 공개했어요.",
    example: "krdscn/ui",
    href: "#projects",
    Icon: LayersIcon,
  },
]
