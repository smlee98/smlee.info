import type { ComponentId } from "@/config/component-menu"

import type { TopicId } from "../guide/topics"
import { contentGuides } from "./detail-guides-content"
import { controlGuides } from "./detail-guides-controls"
import { dataGuides } from "./detail-guides-data"

export type Property = {
  name: string
  type: string
  defaultValue?: string
  description: string
}

export type DetailGuide = {
  criteria: [string, string][]
  related: ComponentId
  topic: TopicId
  properties: Property[]
}

export const guides = {
  ...controlGuides,
  ...contentGuides,
  ...dataGuides,
  button: {
    criteria: [
      [
        "실행과 이동",
        "변경 사항을 저장할 때는 버튼을, 저장한 글을 열 때는 링크를 써요.",
      ],
      [
        "되돌리기 어려운 작업",
        "파일을 영구 삭제할 때는 삭제할 파일 이름을 먼저 보여주고, 확인 버튼에 Danger를 써요.",
      ],
    ],
    related: "toggle-button",
    topic: "color",
    properties: [
      {
        name: "variant",
        type: '"fill" | "weak" | "link" | "tool" | "short" | "long"',
        defaultValue: '"tool"',
        description:
          "기본 사용법 예시에서는 fill을 지정해요. 생략하면 tool이 적용돼요.",
      },
      {
        name: "color",
        type: '"primary" | "dark" | "success" | "danger" | "light"',
        defaultValue: '"primary"',
        description: "fill과 weak에 적용할 색을 정해요.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg" | "icon-sm" | "icon" | "icon-lg"',
        defaultValue: '"lg"',
        description: "아이콘만 쓰면 aria-label에 동작을 적어요.",
      },
      {
        name: "loading",
        type: "boolean",
        defaultValue: "false",
        description: "작업 중임을 표시하고 다시 누르는 동작을 막아요.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "버튼을 비활성화해요. 키보드 초점도 건너뛰어요.",
      },
      {
        name: "asChild",
        type: "boolean",
        defaultValue: "false",
        description: "자식 요소 하나에 버튼의 스타일과 동작을 적용해요.",
      },
      {
        name: "onClick",
        type: "MouseEventHandler<HTMLButtonElement>",
        defaultValue: "undefined",
        description: "버튼을 실행했을 때 호출해요.",
      },
    ],
  },
  "date-picker": {
    criteria: [
      [
        "날짜 하나",
        "생일처럼 날짜를 알고 있으면 직접 입력하고, 요일을 살펴야 하는 방문일은 달력에서 고를 수 있게 해요.",
      ],
      [
        "시작일과 종료일",
        "숙박처럼 두 날짜가 한 쌍이면 기간으로 선택해요. 달력에서 두 날짜를 고른 뒤 적용할 때 확정해요.",
      ],
    ],
    related: "calendar",
    topic: "validation",
    properties: [
      {
        name: "label",
        type: "string",
        description: "방문일, 숙박 기간처럼 입력할 날짜의 용도를 알려요.",
      },
      {
        name: "mode",
        type: '"single" | "range"',
        defaultValue: '"single"',
        description: "날짜 하나 또는 시작일과 종료일을 선택해요.",
      },
      {
        name: "value",
        type: "Date | DateRange | undefined",
        defaultValue: "undefined",
        description:
          "선택한 값을 상위에서 관리해요. 기간은 { from, to }로 전달해요.",
      },
      {
        name: "onChange",
        type: "((value: Date | undefined) => void) | ((value: DateRange | undefined) => void)",
        description:
          "날짜를 확정하면 선택한 값을 받아요. 값을 지우면 undefined를 받아요.",
      },
      {
        name: "min, max",
        type: "Date",
        defaultValue: "undefined",
        description:
          "선택할 수 있는 첫날과 마지막 날을 정해요. 양 끝 날짜도 포함해요.",
      },
      {
        name: "disabled",
        type: "(date: Date) => boolean",
        defaultValue: "undefined",
        description:
          "true를 반환한 날은 선택할 수 없어요. 기간 안에 포함돼도 적용을 막아요.",
      },
    ],
  },
  "line-chart": {
    criteria: [
      [
        "시간에 따른 변화",
        "주간 방문 추이처럼 앞뒤 값의 흐름을 읽을 때 써요. 지점별 판매량을 비교할 때는 막대가 더 분명해요.",
      ],
      [
        "누락된 기록",
        "집계가 멈춘 날에는 선을 끊어요. 집계 결과가 0건인 날은 기준선에 점을 표시해요.",
      ],
    ],
    related: "bar-chart",
    topic: "data-visualization",
    properties: [
      {
        name: "label",
        type: "string",
        description: "차트가 보여주는 내용을 이름으로 전달해요.",
      },
      {
        name: "labels",
        type: "string[]",
        description: "날짜나 요일을 가로축 순서대로 넣어요.",
      },
      {
        name: "series",
        type: "{ label: string; values: (number | null)[] }[]",
        description:
          "계열 이름과 각 항목의 값을 넣어요. 기록이 없으면 null을 써요.",
      },
      {
        name: "mode",
        type: '"line" | "area" | "stack" | "mixed"',
        defaultValue: '"line"',
        description:
          "선, 영역, 누적 영역을 선택해요. mixed는 첫 계열만 막대로 그려요.",
      },
      {
        name: "unit",
        type: "string",
        defaultValue: '"건"',
        description: "수치 뒤에 붙일 단위를 정해요.",
      },
      {
        name: "size",
        type: '"default" | "compact"',
        defaultValue: '"default"',
        description: "공간이 좁으면 compact로 그래프 높이를 줄여요.",
      },
    ],
  },
  "chat-message": {
    criteria: [
      [
        "앞선 대화에 답할 때",
        "질문이 가리키는 문장만 인용해요. 긴 답변에서 특정 문장을 짚어 다시 물을 때 유용해요.",
      ],
      [
        "같은 질문에 여러 답변이 있을 때",
        "답변을 한 번에 하나씩 보여주고, 이전 답변으로 돌아가 비교할 수 있게 해요.",
      ],
    ],
    related: "markdown",
    topic: "writing",
    properties: [
      {
        name: "question",
        type: "string",
        description: "질문은 입력한 문장 그대로 표시해요.",
      },
      {
        name: "replies",
        type: "readonly [string, ...string[]]",
        description:
          "마크다운 답변을 하나 이상 넣어요. 두 개부터 이전·다음 버튼이 보여요.",
      },
      {
        name: "sources",
        type: "readonly { title: string; excerpt: string; href: string }[]",
        defaultValue: "undefined",
        description:
          "답변의 [1], [2]에 대응하는 출처를 순서대로 넣어요. 같은 번호는 같은 자료를 열어요.",
      },
      {
        name: "quote",
        type: "string",
        defaultValue: "undefined",
        description: "질문 위에 앞선 대화의 일부를 인용해요.",
      },
      {
        name: "compact",
        type: "boolean",
        defaultValue: "false",
        description: "목록 미리보기처럼 공간이 좁을 때 간격을 줄여요.",
      },
    ],
  },
} satisfies Record<ComponentId, DetailGuide>
