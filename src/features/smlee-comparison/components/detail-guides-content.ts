import type { ComponentId } from "@/config/component-menu"

import type { DetailGuide } from "./detail-guide-data"

export const contentGuides = {
  modal: {
    criteria: [
      [
        "결정이 필요한 순간",
        "제목을 수정하거나 삭제를 확인할 때처럼, 한 가지 결정에 집중해야 할 때 써요.",
      ],
      [
        "취소할 수 있는 편집",
        "편집 중인 제목은 따로 보관하고 저장을 눌렀을 때만 원래 제목을 바꿔요.",
      ],
    ],
    related: "sheet",
    topic: "surface",
    properties: [
      {
        name: "open",
        type: "boolean",
        description: "편집 창이 열려 있는지 외부에서 정해요.",
        defaultValue: "undefined",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "닫을 때 저장하지 않은 초안을 정리해요.",
        defaultValue: "undefined",
      },
      {
        name: "ModalTrigger.asChild",
        type: "boolean",
        description: "기존 버튼을 여는 동작에 연결해요.",
        defaultValue: "false",
      },
      {
        name: "ModalClose.asChild",
        type: "boolean",
        description: "취소 버튼을 닫기 동작에 연결해요.",
        defaultValue: "false",
      },
    ],
  },
  sheet: {
    criteria: [
      [
        "화면과 함께 보는 내용",
        "목록에서 선택한 항목의 세부 정보를 확인할 때 써요. 화면이 좁으면 아래에서 열어요.",
      ],
      [
        "높이를 바꾸는 경우",
        "자료 목록처럼 한 번에 볼 수 있는 항목 수를 늘려야 할 때 손잡이를 제공해요.",
      ],
    ],
    related: "modal",
    topic: "layout",
    properties: [
      {
        name: "open",
        type: "boolean",
        description: "시트가 열려 있는지 정해요.",
        defaultValue: "undefined",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "열기와 닫기 요청을 받아요.",
        defaultValue: "undefined",
      },
      {
        name: "SheetContent.side",
        type: '"right" | "bottom"',
        description: "시트가 나타나는 방향을 정해요.",
        defaultValue: '"bottom"',
      },
      {
        name: "SheetContent.resizable",
        type: "boolean",
        description: "하단 시트를 더 높게 펼칠 수 있게 해요.",
        defaultValue: "true",
      },
      {
        name: "SheetContent.onDismiss",
        type: "() => void",
        description: "하단 시트를 아래로 쓸어 닫을 때 호출해요.",
        defaultValue: "undefined",
      },
    ],
  },
  dropdown: {
    criteria: [
      [
        "한 항목에 대한 작업",
        "고정이나 보관처럼 한 파일에 적용할 작업은 파일 이름 옆에 모아요.",
      ],
      [
        "선택할 수 없는 작업",
        "보관한 파일은 고정할 수 없어요. 메뉴에 고정 항목을 남기고 선택을 막아요.",
      ],
    ],
    related: "popover",
    topic: "state",
    properties: [
      {
        name: "open",
        type: "boolean",
        description: "메뉴를 여는 시점을 외부에서 정해요.",
        defaultValue: "undefined",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "열림과 닫힘을 부모에 전달해요.",
        defaultValue: "undefined",
      },
      {
        name: "DropdownMenuContent.align",
        type: '"start" | "center" | "end"',
        description: "메뉴와 여는 버튼의 어느 쪽을 맞출지 정해요.",
        defaultValue: '"start"',
      },
      {
        name: "DropdownMenuItem.disabled",
        type: "boolean",
        description: "항목 선택을 막아요.",
        defaultValue: "false",
      },
      {
        name: "DropdownMenuItem.onSelect",
        type: "(event: Event) => void",
        description: "선택한 항목의 작업을 실행해요.",
        defaultValue: "undefined",
      },
    ],
  },
  popover: {
    criteria: [
      [
        "버튼 가까이에서 확인",
        "배송 안내처럼 현재 화면을 보면서 확인할 정보를 버튼 주변에 보여줘요.",
      ],
      [
        "간단한 설정",
        "댓글 알림처럼 바로 바꿀 수 있는 옵션은 스위치와 변경 결과를 가까이 배치해요.",
      ],
    ],
    related: "tooltip",
    topic: "surface",
    properties: [
      {
        name: "open",
        type: "boolean",
        description: "외부에서 팝오버의 열림 상태를 관리해요.",
        defaultValue: "undefined",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "열림 상태가 바뀔 때 호출해요.",
        defaultValue: "undefined",
      },
      {
        name: "PopoverTrigger.asChild",
        type: "boolean",
        description: "자식 버튼을 팝오버를 여는 요소로 써요.",
        defaultValue: "false",
      },
      {
        name: "PopoverContent.align",
        type: '"start" | "center" | "end"',
        description: "버튼과 내용의 정렬을 맞춰요.",
        defaultValue: '"center"',
      },
      {
        name: "PopoverContent.sideOffset",
        type: "number",
        description: "버튼과 내용 사이를 픽셀 단위로 띄워요.",
        defaultValue: "8",
      },
    ],
  },
  tooltip: {
    criteria: [
      [
        "아이콘의 뜻",
        "아이콘만 보여주는 버튼에는 ‘복사’처럼 실행할 동작을 짧게 적어요.",
      ],
      [
        "계속 보여줄 정보",
        "입력 조건처럼 놓치면 안 되는 내용은 입력칸 옆에 항상 표시해요.",
      ],
    ],
    related: "popover",
    topic: "writing",
    properties: [
      {
        name: "TooltipProvider.delayDuration",
        type: "number",
        description:
          "포인터를 올린 뒤 설명이 나타나기까지 기다리는 시간이에요. 단위는 밀리초예요.",
        defaultValue: "350",
      },
      {
        name: "TooltipTrigger.aria-label",
        type: "string",
        defaultValue: "undefined",
        description: "버튼의 동작을 보조 기술에도 알려줘요.",
      },
      {
        name: "TooltipContent.side",
        type: '"top" | "right" | "bottom" | "left"',
        description: "설명이 나타날 방향을 정해요.",
        defaultValue: '"top"',
      },
      {
        name: "TooltipContent.sideOffset",
        type: "number",
        description: "설명과 대상 사이의 간격을 픽셀로 정해요.",
        defaultValue: "8",
      },
    ],
  },
  avatar: {
    criteria: [
      [
        "한 사람을 구분할 때",
        "이름과 함께 일러스트를 보여주고, 이미지가 없으면 이름의 첫 글자를 써요.",
      ],
      [
        "참여자가 많을 때",
        "대표 참여자만 나란히 보여주고 나머지는 인원수로 표시해요. 전체 이름은 목록에서 확인해요.",
      ],
    ],
    related: "badge",
    topic: "icons",
    properties: [
      {
        name: "Portrait.name",
        type: "string",
        description: "참여자의 이름과 이미지 대신 보여줄 첫 글자를 정해요.",
      },
      {
        name: "Portrait.src",
        type: "string",
        description: "표시할 이미지의 주소를 지정해요.",
        defaultValue: "undefined",
      },
      {
        name: "Portrait.size",
        type: '"default" | "sm" | "lg"',
        description: "목록이나 프로필에 맞춰 크기를 정해요.",
        defaultValue: '"default"',
      },
    ],
  },
  badge: {
    criteria: [
      [
        "짧은 상태 표시",
        "대여 가능 여부처럼 항목을 구분할 때는 한두 단어로 뜻을 전해요.",
      ],
      [
        "알림 개수",
        "읽지 않은 알림이 많으면 표시할 수의 상한을 정해요. 실제 개수는 보조 기술로 읽을 수 있어요.",
      ],
    ],
    related: "avatar",
    topic: "color",
    properties: [
      {
        name: "tone",
        type: '"neutral" | "primary" | "success" | "warning" | "danger"',
        description: "표시할 내용에 맞춰 색을 골라요.",
        defaultValue: '"neutral"',
      },
      {
        name: "count",
        type: "number",
        description: "개수를 표시해요. 1보다 작으면 배지를 숨겨요.",
        defaultValue: "undefined",
      },
      {
        name: "limit",
        type: "number",
        description: "상한을 넘으면 숫자 뒤에 +를 붙여요.",
        defaultValue: "99",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "개수를 지정하지 않을 때 보여줄 문구예요.",
        defaultValue: "undefined",
      },
    ],
  },
  card: {
    criteria: [
      [
        "정보를 묶을 때",
        "책 제목, 설명, 열기 버튼처럼 한 항목을 설명하는 내용을 한곳에 묶어요.",
      ],
      [
        "선택과 실행",
        "카드를 선택하는 동작과 미리보기를 여는 동작을 구분해 각각의 조작부에 이름을 붙여요.",
      ],
    ],
    related: "list-view",
    topic: "spacing",
    properties: [
      {
        name: "size",
        type: '"default" | "sm"',
        description: "내용이 많은 카드와 목록 안의 작은 카드를 구분해요.",
        defaultValue: '"default"',
      },
      {
        name: "selected",
        type: "boolean",
        description: "선택된 카드의 경계를 강조해요.",
        defaultValue: "undefined",
      },
      {
        name: "CardTitle.children",
        type: "ReactNode",
        description: "카드에서 가장 먼저 읽을 제목을 넣어요.",
        defaultValue: "undefined",
      },
      {
        name: "CardAction.children",
        type: "ReactNode",
        description: "제목 옆에 놓을 조작부를 넣어요.",
        defaultValue: "undefined",
      },
    ],
  },
  "list-view": {
    criteria: [
      [
        "한 항목과 여러 항목",
        "한 곡을 재생하려면 하나만 고르게 하고, 재생 목록에는 여러 곡을 담을 수 있게 해요.",
      ],
      [
        "검색과 선택",
        "검색 결과가 좁아져도 먼저 고른 항목을 유지해요. 선택 수에는 숨겨진 항목도 포함해요.",
      ],
    ],
    related: "combo-box",
    topic: "state",
    properties: [
      {
        name: "items",
        type: "ListItem[]",
        description: "각 항목의 id와 이름, 설명을 전달해요.",
      },
      {
        name: "selected",
        type: "string[]",
        description: "선택한 항목의 id 목록이에요.",
      },
      {
        name: "onSelect",
        type: "(ids: string[]) => void",
        description: "선택이 바뀌면 새 id 목록을 전달해요.",
      },
      {
        name: "multiple",
        type: "boolean",
        description: "여러 항목을 함께 선택할 수 있어요.",
        defaultValue: "false",
      },
      {
        name: "query",
        type: "string",
        description: "이름과 설명에서 찾을 검색어예요.",
        defaultValue: '""',
      },
      {
        name: "onQuery",
        type: "(query: string) => void",
        description: "검색어가 바뀔 때 호출해요.",
        defaultValue: "undefined",
      },
      {
        name: "label",
        type: "string",
        description: "목록의 용도를 알려주는 이름이에요.",
        defaultValue: '"항목 선택"',
      },
    ],
  },
  timeline: {
    criteria: [
      [
        "날짜별 기록",
        "지나온 기록과 예정된 일을 날짜별로 나열해요. 순서대로 입력할 단계에는 Stepper를 써요.",
      ],
      [
        "정보의 깊이",
        "날짜와 제목만으로 이해할 수 있으면 그대로 보여주고, 긴 설명은 펼쳐서 읽게 해요.",
      ],
    ],
    related: "stepper",
    topic: "typography",
    properties: [
      {
        name: "events",
        type: "Entry[]",
        description: "날짜와 제목, 고유 id를 담은 기록 목록이에요.",
      },
      {
        name: "expanded",
        type: "string[]",
        description: "설명을 펼쳐 둔 기록의 id를 지정해요.",
        defaultValue: "undefined",
      },
      {
        name: "onExpandedChange",
        type: "(ids: string[]) => void",
        description: "펼쳐진 기록의 id 목록이 바뀌면 호출해요.",
        defaultValue: "undefined",
      },
      {
        name: "reversed",
        type: "boolean",
        description: "전달한 기록의 순서를 뒤집어 보여줘요.",
        defaultValue: "false",
      },
    ],
  },
  carousel: {
    criteria: [
      [
        "순서대로 둘러보기",
        "같은 주제의 사진이나 소개를 한 장씩 보여줘요. 여러 항목을 한눈에 비교할 때는 목록을 써요.",
      ],
      [
        "원하는 장면 찾기",
        "찾고 싶은 그림이 분명하면 작은 미리보기를 함께 제공해요.",
      ],
    ],
    related: "tabs",
    topic: "layout",
    properties: [
      {
        name: "slides",
        type: "readonly Slide[]",
        description: "각 장면의 id, 제목과 이미지 또는 내용을 전달해요.",
      },
      {
        name: "index",
        type: "number",
        description: "첫 장면을 0으로 세어 현재 위치를 지정해요.",
      },
      {
        name: "onChange",
        type: "(index: number) => void",
        description: "장면을 옮겼을 때 새 위치를 전달해요.",
      },
      {
        name: "label",
        type: "string",
        description: "슬라이드 묶음의 주제를 알려줘요.",
      },
      {
        name: "thumbnails",
        type: "boolean",
        description: "작은 미리보기에서 장면을 고를 수 있어요.",
        defaultValue: "false",
      },
    ],
  },
  "file-tree": {
    criteria: [
      [
        "폴더 관계",
        "상위 폴더와 하위 파일의 관계가 중요할 때 써요. 같은 위치의 파일만 골라야 할 때는 목록이 간결해요.",
      ],
      [
        "접근 제한",
        "열 수 없는 폴더에는 잠금 표시를 붙이고 하위 파일을 펼치지 않아요.",
      ],
    ],
    related: "list-view",
    topic: "layout",
    properties: [
      {
        name: "nodes",
        type: "Node[]",
        description:
          "각 항목의 id와 이름, 부모 id를 전달해요. 최상위의 부모는 null이에요.",
      },
      {
        name: "expanded",
        type: "string[]",
        description: "펼친 폴더의 id 목록이에요.",
      },
      {
        name: "onExpand",
        type: "(ids: string[]) => void",
        description: "폴더를 열거나 닫으면 새 목록을 전달해요.",
      },
      {
        name: "selected",
        type: "string",
        description: "선택한 파일의 id예요.",
      },
      {
        name: "onSelect",
        type: "(id: string) => void",
        description: "파일을 선택하면 해당 id를 전달해요.",
      },
      {
        name: "mode",
        type: '"open" | "choose"',
        description: "파일을 열어 내용을 보거나 선택한 경로를 확인해요.",
        defaultValue: '"open"',
      },
    ],
  },
  "toggle-button": {
    criteria: [
      [
        "켜고 끄는 동작",
        "북마크처럼 같은 버튼으로 선택을 취소할 수 있을 때 써요. 한 번 실행하는 저장은 일반 버튼으로 처리해요.",
      ],
      [
        "선택 표시",
        "누른 순간에는 아이콘이 튀어 오르고, 손을 뗀 뒤에는 채워진 모양으로 선택을 알려요.",
      ],
    ],
    related: "button",
    topic: "motion",
    properties: [
      {
        name: "icon",
        type: "ReactNode",
        description: "선택 상태를 나타낼 아이콘을 넣어요.",
      },
      {
        name: "pressed",
        type: "boolean",
        description:
          "외부에서 선택 여부를 정해요. 생략하면 버튼이 직접 관리해요.",
        defaultValue: "undefined",
      },
      {
        name: "onPressedChange",
        type: "(pressed: boolean) => void",
        description: "선택하거나 해제하면 새 값을 전달해요.",
        defaultValue: "undefined",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "기존 선택을 보여주고 변경을 막아요.",
        defaultValue: "false",
      },
    ],
  },
  "emoji-reaction-button": {
    criteria: [
      [
        "여러 사람의 반응",
        "같은 이모지를 고른 인원수를 표시하고, 내가 고른 반응에는 테두리를 둘러요.",
      ],
      [
        "새 반응 추가",
        "기존 반응 중에 원하는 것이 없을 때 이름으로 찾아 추가할 수 있게 해요.",
      ],
    ],
    related: "toggle-button",
    topic: "color",
    properties: [
      {
        name: "ReactionBar.reactions",
        type: "Reaction[]",
        description: "이모지, 이름, 인원수와 내 참여 여부를 전달해요.",
      },
      {
        name: "ReactionBar.onChange",
        type: "(next: Reaction[]) => void",
        description: "반응을 추가하거나 취소하면 새 목록을 전달해요.",
      },
      {
        name: "ReactionBar.add",
        type: "boolean",
        description: "새 이모지를 찾아 추가할 버튼을 보여줘요.",
        defaultValue: "false",
      },
    ],
  },
  rating: {
    criteria: [
      [
        "직접 평가할 때",
        "별 하나를 두 구간으로 나눠 0.5점씩 선택해요. 점수마다 기준이 있다면 짧은 설명을 붙여요.",
      ],
      [
        "평균을 보여줄 때",
        "평균 점수는 4.2점처럼 계산된 값을 그대로 보여주고 평가 건수를 함께 적어요.",
      ],
    ],
    related: "number-value",
    topic: "typography",
    properties: [
      {
        name: "value",
        type: "number",
        description: "선택한 점수 또는 평균 점수를 전달해요.",
      },
      {
        name: "label",
        type: "string",
        description: "평가하는 항목의 이름이에요.",
      },
      {
        name: "max",
        type: "number",
        description: "별의 개수와 만점을 정해요.",
        defaultValue: "5",
      },
      {
        name: "labels",
        type: "readonly string[]",
        description: "0.5점부터 반 점마다 설명을 붙여요.",
        defaultValue: "[]",
      },
      {
        name: "readOnly",
        type: "boolean",
        description:
          "평균 점수를 표시할 때 켜요. 이때는 onChange를 전달하지 않아요.",
        defaultValue: "false",
      },
      {
        name: "onChange",
        type: "(value: number) => void",
        description: "읽기 전용이 아닐 때 필수예요. 선택한 점수를 전달해요.",
        defaultValue: "undefined",
      },
      {
        name: "count",
        type: "number",
        description: "읽기 전용일 때 평가 건수를 표시해요.",
        defaultValue: "undefined",
      },
    ],
  },
  toolbar: {
    criteria: [
      [
        "서식과 정렬",
        "굵게와 기울임은 함께 선택할 수 있어요. 문단 정렬은 한 번에 한 방향만 선택해요.",
      ],
      [
        "반복할 수 있는 실행",
        "실행 취소와 다시 실행처럼 선택이 남지 않는 작업은 ActionBar에 모아요.",
      ],
    ],
    related: "toggle-button",
    topic: "state",
    properties: [
      {
        name: "label",
        type: "string",
        description: "도구 모음의 용도를 알려주는 이름이에요.",
      },
      {
        name: "items",
        type: "Item[]",
        description: "도구마다 id, 이름, 아이콘과 선택 여부를 전달해요.",
      },
      {
        name: "onAction",
        type: "(id: string) => void",
        description: "실행할 도구의 id를 전달해요.",
      },
      {
        name: "onEscape",
        type: "() => void",
        description: "Esc를 누르면 편집 영역으로 돌아가도록 연결해요.",
      },
      {
        name: "single",
        type: "boolean",
        description: "한 번에 한 도구만 선택할 수 있게 해요.",
        defaultValue: "false",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "도구 모음 전체의 조작을 막아요.",
        defaultValue: "false",
      },
    ],
  },
  resizable: {
    criteria: [
      [
        "두 영역을 함께 볼 때",
        "문서와 미리보기를 나란히 보여주고, 작업에 필요한 쪽을 넓힐 수 있게 해요.",
      ],
      [
        "좁은 화면",
        "두 영역을 나란히 놓기 어려우면 위아래로 쌓고 각 영역의 최소 크기를 확보해요.",
      ],
    ],
    related: "slider",
    topic: "layout",
    properties: [
      {
        name: "first",
        type: "ReactNode",
        description: "왼쪽 또는 위쪽에 표시할 내용이에요.",
      },
      {
        name: "second",
        type: "ReactNode",
        description: "오른쪽 또는 아래쪽에 표시할 내용이에요.",
      },
      {
        name: "label",
        type: "string",
        description: "경계선으로 조절할 영역의 이름이에요.",
      },
      {
        name: "ratio",
        type: "number",
        description: "첫 영역의 비율을 소수로 지정해요. 0.5는 절반이에요.",
      },
      {
        name: "onResize",
        type: "(ratio: number) => void",
        description: "경계선을 옮기면 첫 영역의 새 비율을 전달해요.",
      },
      {
        name: "axis",
        type: '"x" | "y"',
        description: "가로로 나누려면 x, 세로로 나누려면 y를 써요.",
        defaultValue: '"x"',
      },
    ],
  },
  fieldset: {
    criteria: [
      [
        "공통 질문",
        "새 댓글과 답글 알림처럼 같은 질문에 답하는 선택지는 하나의 제목 아래에 묶어요.",
      ],
      [
        "오류가 있는 위치",
        "한 칸만 고치면 될 때는 해당 칸에 오류를 붙이고, 여러 값의 관계가 잘못됐을 때는 그룹에 안내해요.",
      ],
    ],
    related: "checkbox",
    topic: "validation",
    properties: [
      {
        name: "legend",
        type: "ReactNode",
        description: "입력 항목을 묶는 질문이나 제목이에요.",
      },
      {
        name: "help",
        type: "string",
        description: "그룹 전체에 적용할 입력 조건을 알려줘요.",
        defaultValue: "undefined",
      },
      {
        name: "error",
        type: "string",
        description: "함께 수정해야 하는 값을 그룹 아래에서 안내해요.",
        defaultValue: "undefined",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "기존 값은 보여주고 그룹의 입력을 막아요.",
        defaultValue: "false",
      },
    ],
  },
  "search-field": {
    criteria: [
      [
        "입력과 검색 시점",
        "짧은 목록은 입력할 때마다 좁혀요. 조회에 시간이 걸리면 Enter로 검색을 확정해요.",
      ],
      [
        "결과가 없을 때",
        "일치하는 항목이 없으면 검색어를 바꾸거나 지울 수 있게 안내해요.",
      ],
    ],
    related: "combo-box",
    topic: "feedback",
    properties: [
      {
        name: "label",
        type: "string",
        description: "무엇을 검색할지 알려주는 이름이에요.",
      },
      {
        name: "value",
        type: "string",
        description: "입력칸에 표시할 검색어예요.",
      },
      {
        name: "onChange",
        type: "(value: string) => void",
        description: "입력할 때마다 변경된 문자열을 전달해요.",
      },
      {
        name: "onSearch",
        type: "(query: string) => void",
        description: "검색할 시점에 확정된 검색어를 전달해요.",
      },
      {
        name: "count",
        type: "number",
        description: "검색 결과가 있을 때 개수를 표시해요.",
      },
      {
        name: "submitOnly",
        type: "boolean",
        description: "입력 중에는 검색을 미루고 Enter로 실행해요.",
        defaultValue: "false",
      },
      {
        name: "placeholder",
        type: "string",
        description: "비어 있을 때 보여줄 예시예요. 생략하면 label을 써요.",
        defaultValue: "undefined",
      },
    ],
  },
  "number-field": {
    criteria: [
      [
        "수량과 예산",
        "한두 단계씩 조절할 수량은 증감 버튼을 붙이고, 큰 금액은 직접 입력할 수 있게 해요.",
      ],
      [
        "소수 자릿수",
        "0.5kg씩 조절할 때는 2를 입력해도 확정한 값은 2.0kg이에요.",
      ],
    ],
    related: "number-value",
    topic: "typography",
    properties: [
      {
        name: "value",
        type: "number",
        description: "현재 확정된 숫자예요.",
      },
      {
        name: "onChange",
        type: "(value: number) => void",
        description: "값을 확정하면 새 숫자를 전달해요.",
      },
      {
        name: "label",
        type: "string",
        description: "입력할 수량이나 금액의 이름이에요.",
      },
      {
        name: "unit",
        type: "string",
        description: "숫자 뒤에 표시할 단위예요.",
      },
      {
        name: "min",
        type: "number",
        description: "입력할 수 있는 최솟값이에요.",
      },
      {
        name: "max",
        type: "number",
        description: "입력할 수 있는 최댓값이에요.",
      },
      {
        name: "step",
        type: "number",
        description: "한 번에 늘리거나 줄일 간격이에요.",
        defaultValue: "1",
      },
      {
        name: "showStepper",
        type: "boolean",
        description: "양쪽에 증감 버튼을 표시해요.",
        defaultValue: "true",
      },
    ],
  },
  "combo-box": {
    criteria: [
      [
        "목록에서 찾기",
        "악기 이름처럼 후보가 많고 이름의 일부를 알고 있을 때 검색으로 선택지를 좁혀요.",
      ],
      [
        "새 항목 허용",
        "정해진 후보만 골라야 하면 목록에서 선택해요. 새 이름을 받아도 될 때만 입력한 값을 추가해요.",
      ],
    ],
    related: "select",
    topic: "validation",
    properties: [
      {
        name: "label",
        type: "string",
        description: "검색하고 선택할 대상의 이름이에요.",
      },
      {
        name: "options",
        type: "string[]",
        description: "검색할 후보 목록이에요.",
      },
      {
        name: "values",
        type: "string[]",
        description: "선택한 값의 목록이에요. 단일 선택에서도 배열을 써요.",
      },
      {
        name: "onChange",
        type: "(values: string[]) => void",
        description: "선택이 바뀌면 새 목록을 전달해요.",
      },
      {
        name: "multiple",
        type: "boolean",
        description: "여러 후보를 함께 고를 수 있게 해요.",
        defaultValue: "false",
      },
      {
        name: "allowCreate",
        type: "boolean",
        description: "목록에 없는 이름을 새 항목으로 추가할 수 있게 해요.",
        defaultValue: "false",
      },
      {
        name: "defaultQuery",
        type: "string",
        description: "처음 보여줄 검색어를 지정해요.",
        defaultValue: '""',
      },
      {
        name: "pending",
        type: "boolean",
        description: "검색 중에는 후보 대신 ‘찾고 있어요.’를 표시해요.",
        defaultValue: "false",
      },
    ],
  },
  "tag-group": {
    criteria: [
      [
        "이름을 직접 정할 때",
        "책에 붙일 주제를 직접 만들고 고칠 때 써요. 목록에서 고르려면 Combo Box를 써요.",
      ],
      [
        "수정과 삭제",
        "이름은 그 자리에서 바꾸고, 태그를 지울 때는 삭제할 이름을 먼저 확인해요.",
      ],
    ],
    related: "combo-box",
    topic: "validation",
    properties: [
      {
        name: "label",
        type: "string",
        description: "태그를 묶는 이름이에요.",
      },
      {
        name: "tags",
        type: "string[]",
        description: "현재 태그의 이름을 순서대로 전달해요.",
      },
      {
        name: "onChange",
        type: "(tags: string[]) => void",
        description: "추가, 수정, 삭제를 확정하면 새 목록을 전달해요.",
      },
      {
        name: "max",
        type: "number",
        description: "추가할 수 있는 태그 수의 상한이에요.",
        defaultValue: "5",
      },
      {
        name: "readOnly",
        type: "boolean",
        description: "태그 이름만 보여주고 추가, 수정, 삭제를 막아요.",
        defaultValue: "false",
      },
    ],
  },
  "drop-zone": {
    criteria: [
      [
        "파일을 고르기 전에",
        "허용하는 확장자와 파일당 용량, 최대 개수를 선택 버튼 가까이에 적어요.",
      ],
      [
        "파일별 오류",
        "조건에 맞지 않는 파일 아래에 이유를 표시해요. 목록에서 제거해도 기기에 있는 원본은 남아요.",
      ],
    ],
    related: "modal",
    topic: "validation",
    properties: [
      {
        name: "multiple",
        type: "boolean",
        description: "여러 파일을 함께 선택할 수 있게 해요.",
        defaultValue: "false",
      },
      {
        name: "accept",
        type: "string[]",
        description: "허용하는 확장자를 점 없이 소문자로 적어요.",
        defaultValue: '["pdf"]',
      },
      {
        name: "maxBytes",
        type: "number",
        description: "파일 하나의 최대 용량을 바이트로 정해요.",
        defaultValue: "5 * 1024 * 1024",
      },
      {
        name: "maxFiles",
        type: "number",
        description: "여러 파일을 선택할 때의 최대 개수예요.",
        defaultValue: "3",
      },
      {
        name: "initialFiles",
        type: "FileInfo[]",
        description: "처음 표시할 파일의 이름과 크기를 전달해요.",
        defaultValue: "[]",
      },
      {
        name: "showCount",
        type: "boolean",
        description: "선택한 파일 수와 한도를 보여줘요.",
        defaultValue: "true",
      },
    ],
  },
  "color-picker": {
    criteria: [
      [
        "색을 맞출 때",
        "이미 아는 색은 HEX 코드로 입력하고, 비슷한 색을 찾을 때는 색조와 밝기를 조절해요.",
      ],
      [
        "미리보기와 적용",
        "불투명도까지 조절할 때는 바뀐 색을 먼저 보여주고 적용을 눌렀을 때만 반영해요.",
      ],
    ],
    related: "slider",
    topic: "color",
    properties: [
      {
        name: "value",
        type: "Color",
        description: "여섯 자리 HEX 코드와 0~100 사이의 불투명도를 전달해요.",
      },
      {
        name: "onChange",
        type: "(value: Color) => void",
        description: "새 색을 반영할 때 호출해요.",
      },
      {
        name: "mode",
        type: '"color" | "code" | "opacity"',
        description:
          "색상 선택, 코드 입력, 불투명도 조절 중 필요한 방식을 정해요.",
        defaultValue: '"color"',
      },
    ],
  },
  "rich-text-editor": {
    criteria: [
      [
        "작성과 미리보기",
        "편집할 때는 마크다운 문법을 보여주고, 미리보기에서 제목과 목록의 위계를 확인해요.",
      ],
      [
        "읽기만 할 때",
        "완성된 문서를 읽을 때는 편집 도구를 숨기고 본문에 집중할 수 있게 해요.",
      ],
    ],
    related: "markdown",
    topic: "typography",
    properties: [
      {
        name: "value",
        type: "string",
        description: "편집하거나 읽을 마크다운 원문이에요.",
      },
      {
        name: "onChange",
        type: "(value: string) => void",
        description: "편집하면 변경된 원문을 전달해요.",
        defaultValue: "undefined",
      },
      {
        name: "readOnly",
        type: "boolean",
        description: "편집 도구를 숨기고 문서만 보여줘요.",
        defaultValue: "false",
      },
      {
        name: "initialPreview",
        type: "boolean",
        description: "처음 열 때 미리보기부터 보여줘요.",
        defaultValue: "false",
      },
    ],
  },
} satisfies Partial<Record<ComponentId, DetailGuide>>
