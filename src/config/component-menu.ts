export const componentGroups = [
  { title: "기본 조작", ids: ["button", "switch", "slider"] },
  { title: "선택", ids: ["checkbox", "radio-group", "segment"] },
  { title: "입력", ids: ["input", "text-area", "select", "input-otp"] },
  {
    title: "탐색",
    ids: [
      "tabs",
      "bottom-tab",
      "breadcrumbs",
      "pagination",
      "stepper",
      "accordion",
      "command",
    ],
  },
  {
    title: "피드백",
    ids: ["toast", "alert", "progress-bar", "meter", "skeleton", "empty-state"],
  },
] as const

export type ComponentId = (typeof componentGroups)[number]["ids"][number]
export const componentIds = componentGroups.flatMap<ComponentId>(
  ({ ids }) => ids
)

export const catalog = {
  button: {
    title: "Button",
    name: "버튼",
    caption: "눌러서 실행해요.",
    description: "저장이나 전송처럼 한 번 눌러 실행하는 동작에 써요.",
    href: "/components/view/button",
    keywords: [
      "저장",
      "전송",
      "실행",
      "Link",
      "링크",
      "하이퍼링크",
      "본문 링크",
      "연결",
      "문서 이동",
      "링크 이동",
      "다른 위치로 이동해요.",
    ],
  },
  switch: {
    title: "Switch",
    name: "스위치",
    caption: "설정을 켜고 꺼요.",
    description: "알림음처럼 켜고 끄는 설정을 바로 바꿀 때 써요.",
    href: "/components/view/switch",
    keywords: ["토글", "알림", "켜기", "끄기"],
  },
  slider: {
    title: "Slider",
    name: "슬라이더",
    caption: "끌어서 값을 조절해요.",
    description: "음량처럼 범위 안에서 값을 조절할 때 써요.",
    href: "/components/view/slider",
    keywords: ["음량", "볼륨", "범위", "조절"],
  },
  checkbox: {
    title: "Checkbox",
    name: "체크박스",
    caption: "여러 항목을 골라요.",
    description: "관심 주제처럼 여러 항목을 각각 선택하거나 해제할 때 써요.",
    href: "/components/view/checkbox",
    keywords: ["체크", "확인란", "다중 선택", "복수 선택", "전체 선택"],
  },
  "radio-group": {
    title: "Radio Group",
    name: "라디오 그룹",
    caption: "하나만 골라요.",
    description: "배송 방법처럼 여러 선택지 중 하나만 고를 때 써요.",
    href: "/components/view/radio-group",
    keywords: ["라디오 버튼", "단일 선택", "radio button", "radio-group"],
  },
  segment: {
    title: "Segmented Control",
    name: "분할 선택",
    caption: "보기를 전환해요.",
    description: "일·주·월처럼 짧은 선택지로 같은 화면의 보기를 바꿀 때 써요.",
    href: "/components/view/segment",
    keywords: ["세그먼트", "세그먼티드 컨트롤", "보기 전환", "segment"],
  },
  input: {
    title: "Input",
    name: "입력 필드",
    caption: "한 줄로 입력해요.",
    description: "이름이나 별명처럼 짧은 내용을 한 줄로 입력할 때 써요.",
    href: "/components/view/input",
    keywords: ["인풋", "한 줄 입력", "텍스트 필드", "이름", "text field"],
  },
  "text-area": {
    title: "Textarea",
    name: "여러 줄 입력",
    caption: "여러 줄로 입력해요.",
    description: "메모나 소개글처럼 여러 줄로 이어지는 글을 쓸 때 써요.",
    href: "/components/view/text-area",
    keywords: ["텍스트 영역", "텍스트 에어리어", "메모", "장문", "text-area"],
  },
  select: {
    title: "Select",
    name: "선택 목록",
    caption: "목록에서 골라요.",
    description: "여러 선택지를 목록으로 펼쳐 하나를 고를 때 써요.",
    href: "/components/view/select",
    keywords: ["셀렉트", "목록 선택", "선택 상자", "옵션", "입력"],
  },
  "input-otp": {
    title: "Input OTP",
    name: "인증번호 입력",
    caption: "인증번호를 입력해요.",
    description:
      "정해진 자리 수의 인증번호를 한 자리씩 확인하며 입력할 때 써요.",
    href: "/components/view/input-otp",
    keywords: ["otp", "input-otp", "인증 코드", "일회용 비밀번호", "인증번호"],
  },
  tabs: {
    title: "Tabs",
    name: "탭",
    caption: "내용을 전환해요.",
    description: "같은 화면에서 주제별로 나뉜 내용을 하나씩 보여줄 때 써요.",
    href: "/components/view/tabs",
    keywords: ["탭 전환", "탭 메뉴", "밑줄형", "채움형", "tab"],
  },
  "bottom-tab": {
    title: "Bottom Tab",
    name: "하단 탭",
    caption: "주요 화면을 오가요.",
    description: "화면 아래에서 자주 쓰는 주요 메뉴를 바로 오갈 때 써요.",
    href: "/components/view/bottom-tab",
    keywords: ["하단 메뉴", "하단 내비게이션", "바텀 탭", "bottom-tab"],
  },
  breadcrumbs: {
    title: "Breadcrumbs",
    name: "경로 표시",
    caption: "현재 위치를 보여줘요.",
    description:
      "지금 보고 있는 페이지의 위치를 알려주고 상위 경로로 이동할 때 써요.",
    href: "/components/view/breadcrumbs",
    keywords: [
      "브레드크럼",
      "현재 위치",
      "상위 경로",
      "탐색 경로",
      "breadcrumb",
    ],
  },
  pagination: {
    title: "Pagination",
    name: "페이지 이동",
    caption: "페이지를 넘겨요.",
    description: "여러 페이지로 나뉜 목록에서 원하는 페이지로 이동할 때 써요.",
    href: "/components/view/pagination",
    keywords: ["페이지네이션", "쪽 번호", "페이지 번호", "페이징", "paging"],
  },
  stepper: {
    title: "Stepper",
    name: "단계 표시",
    caption: "진행 단계를 보여줘요.",
    description:
      "신청이나 예약처럼 순서가 있는 작업에서 현재 단계와 남은 단계를 보여줄 때 써요.",
    href: "/components/view/stepper",
    keywords: ["스테퍼", "단계별 진행", "이전 단계", "단계 이동", "진행 순서"],
  },
  accordion: {
    title: "Accordion",
    name: "아코디언",
    caption: "내용을 펼치고 접어요.",
    description:
      "자주 묻는 질문처럼 제목을 먼저 보여주고 원하는 내용만 펼칠 때 써요.",
    href: "/components/view/accordion",
    keywords: ["펼치기", "접기", "접이식", "질문과 답변", "FAQ"],
  },
  command: {
    title: "Command",
    name: "명령 메뉴",
    caption: "명령을 찾아 실행해요.",
    description: "검색어로 필요한 기능을 찾고 바로 실행할 때 써요.",
    href: "/components/view/command",
    keywords: [
      "명령 검색",
      "명령 팔레트",
      "커맨드",
      "단축키",
      "command palette",
    ],
  },
  toast: {
    title: "Toast",
    name: "토스트",
    caption: "결과를 알려줘요.",
    description: "저장이나 삭제처럼 끝난 작업의 결과를 잠시 보여줘요.",
    href: "/components/view/toast",
    keywords: ["알림 메시지", "실행 취소", "잠시 표시"],
  },
  alert: {
    title: "Alert",
    name: "알림",
    caption: "상황을 알려줘요.",
    description: "중요한 상황을 알려주고, 필요할 때만 버튼을 덧붙여요.",
    href: "/components/view/alert",
    keywords: ["안내", "경고", "오류", "문제 해결"],
  },
  "progress-bar": {
    title: "Progress Bar",
    name: "진행률",
    caption: "진행률을 알려줘요.",
    description:
      "완료한 작업의 비율을 막대로 보여줘요. 끝을 알 수 없을 때는 진행 중이라는 사실만 알려줘요.",
    href: "/components/view/progress-bar",
    keywords: ["진행 바", "프로그레스", "로딩", "진행 상태"],
  },
  meter: {
    title: "Meter",
    name: "측정값",
    caption: "한도를 보여줘요.",
    description: "정해진 범위에서 현재 값이 어디에 있는지 알려줘요.",
    href: "/components/view/meter",
    keywords: ["미터", "사용량", "용량", "한도", "게이지"],
  },
  skeleton: {
    title: "Skeleton",
    name: "스켈레톤",
    caption: "자리를 표시해요.",
    description:
      "이미지나 글을 불러오는 동안 내용이 들어갈 자리를 미리 보여줘요.",
    href: "/components/view/skeleton",
    keywords: ["로딩", "불러오기", "자리 표시자", "콘텐츠 로딩"],
  },
  "empty-state": {
    title: "Empty State",
    name: "빈 상태",
    caption: "빈 이유를 알려줘요.",
    description: "목록이 비어 있는 이유와 여기에서 할 수 있는 일을 알려줘요.",
    href: "/components/view/empty-state",
    keywords: ["빈 목록", "검색 결과 없음", "빈 화면", "엠프티", "조건 해제"],
  },
} as const

export function isComponentId(id: string): id is ComponentId {
  return Object.hasOwn(catalog, id)
}
