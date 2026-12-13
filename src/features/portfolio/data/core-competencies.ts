import {
  BriefcaseBusinessIcon,
  CodeXmlIcon,
  LayersIcon,
  MessagesSquareIcon,
} from "lucide-react"

export const CORE_COMPETENCIES = [
  {
    title: "운영하는 사람까지 생각해요",
    description:
      "그리드원 홈페이지를 개발하고 공개한 뒤에도 운영했어요. 방문자는 자료를 찾고, 담당자는 코드를 고치지 않고 공지를 올릴 수 있는 사이트예요.",
    example: "그리드원 공식 홈페이지",
    href: "#work-projects",
    Icon: CodeXmlIcon,
  },
  {
    title: "화면이 바뀌어도 익숙하게",
    description:
      "작업 상태를 볼 때도, 일정을 확인할 때도 메뉴와 표는 같은 방식으로 동작해요. 화면을 옮길 때마다 사용법을 다시 익힐 필요가 없도록요.",
    example: "RPA 운영 포털",
    href: "#work-projects",
    Icon: BriefcaseBusinessIcon,
  },
  {
    title: "답변에서 근거까지",
    description:
      "K-water GPT에서는 답변이 만들어지는 대로 읽고 근거 문서도 열어볼 수 있어요. 서버의 응답을 채팅 화면에 바로 이어 붙였어요.",
    example: "K-water GPT",
    href: "#work-projects",
    Icon: MessagesSquareIcon,
  },
  {
    title: "키보드 조작을 기본으로",
    description:
      "krdscn/ui에서 모달을 닫으면 처음 눌렀던 버튼으로 초점이 돌아와요. 이런 동작을 직접 확인하고 KRDS UI 43종을 공개했어요.",
    example: "krdscn/ui",
    href: "#projects",
    Icon: LayersIcon,
  },
]
