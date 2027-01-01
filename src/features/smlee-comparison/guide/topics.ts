export const base = "/foundation"
export const documents = {
  tokens: {
    href: `${base}/tokens`,
    title: "디자인 토큰",
    lead: "색과 크기, 움직임에 이름을 붙여요. 같은 이름을 쓰면 여러 화면에서 한 가지 기준을 지킬 수 있어요.",
    sections: [
      { id: "structure", title: "기본 토큰과 의미 토큰" },
      { id: "example", title: "버튼에 적용하기" },
      { id: "reference", title: "토큰 찾기" },
    ],
  },
  color: {
    href: `${base}/color`,
    title: "색상",
    lead: "강조할 곳에만 색을 쓰고, 같은 의미에는 같은 색을 써요.",
    sections: [
      { id: "usage", title: "색상 사용법" },
      { id: "roles", title: "역할별 색상" },
      { id: "contrast", title: "글자 대비" },
    ],
  },
  typography: {
    href: `${base}/typography`,
    title: "타이포그래피",
    lead: "글자의 크기와 굵기로 제목, 설명, 다음 행동을 구분해요.",
    sections: [
      { id: "example", title: "글자 크기 비교" },
      { id: "rules", title: "글자 위계" },
      { id: "check", title: "긴 문장과 확대" },
    ],
  },
  icons: {
    href: `${base}/icons`,
    title: "아이콘",
    lead: "아이콘은 행동이나 상태를 한눈에 알아볼 수 있게 도와줘요.",
    sections: [
      { id: "example", title: "아이콘 살펴보기" },
      { id: "rules", title: "크기와 선 굵기" },
      { id: "check", title: "이름과 조작 영역" },
    ],
  },
  spacing: {
    href: `${base}/spacing`,
    title: "간격",
    lead: "함께 쓰는 요소는 가깝게 두고, 다른 내용과는 간격을 넓혀요.",
    sections: [
      { id: "example", title: "간격 비교" },
      { id: "rules", title: "간격 정하기" },
      { id: "check", title: "좁은 화면" },
    ],
  },
  layout: {
    href: `${base}/layout`,
    title: "레이아웃",
    lead: "화면이 좁아져도 항목 이름과 조작할 곳을 함께 볼 수 있게 배치해요.",
    sections: [
      { id: "example", title: "화면 너비 바꾸기" },
      { id: "rules", title: "정렬과 배치" },
      { id: "check", title: "긴 항목 이름" },
    ],
  },
  radius: {
    href: `${base}/radius`,
    title: "모서리",
    lead: "버튼, 패널, 손잡이는 크기와 쓰임에 맞게 모서리를 다듬어요.",
    sections: [
      { id: "example", title: "모서리 비교" },
      { id: "rules", title: "크기별 반경" },
      { id: "check", title: "둥근 손잡이" },
    ],
  },
  surface: {
    href: `${base}/surface`,
    title: "표면과 깊이",
    lead: "바탕과 경계선으로 영역을 나누고, 움직이는 손잡이에 깊이를 더해요.",
    sections: [
      { id: "example", title: "표면 살펴보기" },
      { id: "rules", title: "면과 경계" },
      { id: "check", title: "깊이와 그림자" },
    ],
  },
  "data-visualization": {
    href: `${base}/data-visualization`,
    title: "데이터 시각화",
    lead: "값이 0인 날과 기록이 없는 날을 구분하고, 숫자와 단위를 함께 보여줘요.",
    sections: [
      { id: "example", title: "0과 누락된 값" },
      { id: "rules", title: "단위와 자릿수" },
      { id: "check", title: "색과 모양으로 구분하기" },
    ],
  },
  motion: {
    href: `${base}/motion`,
    title: "모션",
    lead: "누르는 순간부터 손을 뗀 뒤까지, 움직임으로 입력에 반응해요.",
    sections: [
      { id: "example", title: "누름과 복원" },
      { id: "rules", title: "움직임의 속도" },
      { id: "check", title: "동작 줄이기" },
    ],
  },
  state: {
    href: `${base}/state`,
    title: "상태",
    lead: "지금 선택한 값과 조작 중인 상태를 구분해서 보여줘요.",
    sections: [
      { id: "example", title: "선택과 누름" },
      { id: "rules", title: "상태의 조합" },
      { id: "check", title: "취소와 복원" },
    ],
  },
  glass: {
    href: `${base}/glass`,
    title: "Liquid Glass",
    lead: "손잡이나 선택 표시를 누르거나 끌 때만 유리 효과를 보여줘요.",
    sections: [
      { id: "example", title: "손잡이 조작" },
      { id: "rules", title: "적용 범위" },
      { id: "check", title: "효과 줄이기" },
    ],
  },
  feedback: {
    href: `${base}/feedback`,
    title: "피드백",
    lead: "입력을 받은 순간부터 결과를 확인할 때까지 지금 어떤 일이 일어나는지 알려요.",
    sections: [
      { id: "save", title: "저장과 재시도" },
      { id: "example", title: "바로 반응하기" },
      { id: "progress", title: "기다리는 동안" },
      { id: "loading", title: "결과와 복구" },
    ],
  },
  validation: {
    href: `${base}/validation`,
    title: "입력과 검증",
    lead: "입력 전에 조건을 알려주고, 잘못된 값은 그대로 둔 채 고칠 방법을 안내해요.",
    sections: [
      { id: "example", title: "입력값 확인하기" },
      { id: "rules", title: "안내하는 시점" },
      { id: "check", title: "다시 시도하기" },
    ],
  },
  accessibility: {
    href: `${base}/accessibility`,
    title: "접근성",
    lead: "키보드나 터치로 조작할 때도 현재 위치와 바뀐 값을 알 수 있어야 해요.",
    sections: [
      { id: "example", title: "키보드로 조작하기" },
      { id: "rules", title: "초점과 조작 영역" },
      { id: "check", title: "보조 설정" },
    ],
  },
  theme: {
    href: `${base}/theme`,
    title: "테마",
    lead: "화면이 밝아지거나 어두워져도 배경, 글자, 버튼의 역할은 같아요.",
    sections: [
      { id: "example", title: "테마 비교" },
      { id: "rules", title: "역할별 색상" },
      { id: "check", title: "설정 유지" },
    ],
  },
  writing: {
    href: `${base}/writing`,
    title: "UX 라이팅",
    lead: "무엇을 바꾸는지, 다음에 무엇을 할 수 있는지 짧고 구체적으로 알려줘요.",
    sections: [
      { id: "example", title: "문구 바꾸기" },
      { id: "rules", title: "행동을 담은 문장" },
      { id: "check", title: "오류 안내" },
    ],
  },
} as const

export type TopicId = keyof typeof documents
export type DocumentId = TopicId
export const topics = Object.keys(documents) as TopicId[]

export function isTopicId(value: string): value is TopicId {
  return Object.hasOwn(documents, value)
}
