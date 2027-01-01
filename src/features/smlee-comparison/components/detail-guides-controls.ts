import type { ComponentId } from "@/config/component-menu"

import type { DetailGuide } from "./detail-guide-data"

export const controlGuides = {
  "copy-button": {
    criteria: [
      [
        "복사할 내용",
        "복사 버튼을 주소나 코드 옆에 두고, 화면을 읽어 주는 도구에서도 대상을 알 수 있도록 ‘주소 복사’처럼 이름을 붙여요.",
      ],
      [
        "직접 복사해야 할 때",
        "성공하면 아이콘을 잠시 체크로 바꿔요. 복사가 차단되면 원문을 선택하고 직접 복사하는 방법을 안내해요.",
      ],
    ],
    related: "button",
    topic: "feedback",
    properties: [
      {
        name: "text",
        type: "string",
        description: "클립보드에 쓸 원문이에요. 비어 있으면 버튼을 잠가요.",
      },
      {
        name: "label",
        type: "string",
        description: "복사 대상과 동작을 함께 알려주는 버튼 이름이에요.",
      },
      {
        name: "targetRef",
        type: "RefObject<HTMLElement | null>",
        defaultValue: "undefined",
        description: "복사가 막혔을 때 선택할 원문 요소를 연결해요.",
      },
      {
        name: "size",
        type: '"icon-sm" | "icon" | "icon-lg"',
        defaultValue: '"icon"',
        description: "함께 놓는 입력칸이나 글의 크기에 맞춰요.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "복사할 수 없는 동안 버튼을 잠가요.",
      },
    ],
  },
  "password-field": {
    criteria: [
      [
        "기존 비밀번호와 새 비밀번호",
        "로그인할 때는 저장된 비밀번호를 채울 수 있게 하고, 가입하거나 비밀번호를 바꿀 때는 새 비밀번호임을 알려요.",
      ],
      [
        "입력 조건",
        "필요한 길이나 조건을 미리 알려요. 잘못 입력했을 때는 고칠 부분을 짚고 입력값과 표시 방식을 유지해요.",
      ],
    ],
    related: "input",
    topic: "validation",
    properties: [
      {
        name: "autoComplete",
        type: '"current-password" | "new-password"',
        defaultValue: '"current-password"',
        description: "기존 비밀번호를 입력하는지 새로 정하는지 구분해요.",
      },
      {
        name: "value",
        type: "string",
        defaultValue: "undefined",
        description: "입력한 값을 외부에서 관리할 때 써요.",
      },
      {
        name: "defaultValue",
        type: "string",
        defaultValue: "undefined",
        description: "처음 표시할 값을 정해요. value와 함께 쓰지 않아요.",
      },
      {
        name: "onChange",
        type: "ChangeEventHandler<HTMLInputElement>",
        defaultValue: "undefined",
        description: "내용이 바뀌면 입력 이벤트를 전달해요.",
      },
      {
        name: "error",
        type: "string",
        defaultValue: "undefined",
        description: "입력칸 아래에 고칠 내용을 보여줘요.",
      },
      {
        name: "readOnly",
        type: "boolean",
        defaultValue: "false",
        description: "내용을 바꿀 수 없게 해요.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "입력과 표시 전환을 모두 잠가요.",
      },
    ],
  },
  spinner: {
    criteria: [
      [
        "작은 영역에서 기다릴 때",
        "입력값을 확인하거나 결과를 불러오는 자리에 놓아요. 완료한 양을 알 수 있으면 진행률을 보여줘요.",
      ],
      [
        "잠깐 나타나는 표시",
        "빠른 응답에는 표시가 깜빡이지 않게 잠시 기다려요. 표시가 사라져도 주변 내용이 움직이지 않도록 자리를 확보해요.",
      ],
    ],
    related: "progress-bar",
    topic: "motion",
    properties: [
      {
        name: "variant",
        type: '"ring" | "dots"',
        defaultValue: '"ring"',
        description: "회전하는 원호와 순서대로 움직이는 점 중에서 골라요.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "작은 입력칸부터 독립된 결과 영역까지 크기를 맞춰요.",
      },
      {
        name: "delay",
        type: "number",
        defaultValue: "0",
        description: "표시하기 전 기다리는 시간이에요. 밀리초로 지정해요.",
      },
      {
        name: "aria-label",
        type: "string",
        defaultValue: '"불러오는 중"',
        description: "화면을 읽어 주는 도구에 어떤 작업을 기다리는지 알려요.",
      },
    ],
  },
  switch: {
    criteria: [
      [
        "바로 반영되는 설정",
        "알림음처럼 누르는 즉시 바뀌는 설정에 써요. 나중에 한꺼번에 제출할 항목에는 체크박스가 어울려요.",
      ],
      [
        "상위 설정과 하위 설정",
        "전체 알림이 꺼지면 소리와 진동 설정을 잠가요. 다시 켤 때는 이전에 고른 값을 유지해요.",
      ],
    ],
    related: "checkbox",
    topic: "glass",
    properties: [
      {
        name: "checked",
        type: "boolean",
        defaultValue: "undefined",
        description:
          "켜짐 여부를 상위에서 관리해요. 처음 상태만 지정하려면 defaultChecked를 써요.",
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean) => void",
        defaultValue: "undefined",
        description: "설정을 바꿀 때 새 값을 받아요.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "상위 설정을 껐을 때 조작을 막아요.",
      },
      {
        name: "defaultChecked",
        type: "boolean",
        defaultValue: "false",
        description: "켜짐 여부를 내부에서 관리할 때 처음 값을 정해요.",
      },
      {
        name: "aria-describedby",
        type: "string",
        defaultValue: "undefined",
        description: "방해 금지 시간처럼 설정에 필요한 설명의 id를 연결해요.",
      },
    ],
  },
  slider: {
    criteria: [
      [
        "범위 안에서 조절할 때",
        "음량처럼 변화의 크기를 가늠하며 조절할 때 써요. 정확한 수치를 입력해야 하면 숫자 입력란을 제공해요.",
      ],
      [
        "단위와 범위",
        "현재 값에 % 같은 단위를 붙여요. 자주 쓰는 값까지 쉽게 이동할 수 있도록 간격을 정해요.",
      ],
    ],
    related: "number-field",
    topic: "glass",
    properties: [
      {
        name: "value",
        type: "number[]",
        defaultValue: "undefined",
        description: "손잡이가 하나라면 [60]처럼 값 하나를 넣어요.",
      },
      {
        name: "defaultValue",
        type: "number[]",
        defaultValue: "[min]",
        description:
          "값을 내부에서 관리할 때 시작 위치를 정해요. 생략하면 최솟값에서 시작해요.",
      },
      {
        name: "onValueChange",
        type: "(value: number[]) => void",
        defaultValue: "undefined",
        description: "조절하는 동안 바뀐 값을 배열로 받아요.",
      },
      {
        name: "min",
        type: "number",
        defaultValue: "0",
        description: "선택할 수 있는 최솟값이에요.",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "100",
        description: "선택할 수 있는 최댓값이에요.",
      },
      {
        name: "step",
        type: "number",
        defaultValue: "1",
        description: "한 번에 바꿀 수 있는 간격을 정해요.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "음소거처럼 조절할 수 없는 동안 입력을 막아요.",
      },
      {
        name: "onValueCommit",
        type: "(value: number[]) => void",
        defaultValue: "undefined",
        description: "조절을 마치고 값이 확정되면 호출해요.",
      },
      {
        name: "aria-labelledby",
        type: "string",
        defaultValue: "undefined",
        description:
          "음량처럼 조절할 항목의 이름을 표시한 요소의 id를 연결해요.",
      },
    ],
  },
  checkbox: {
    criteria: [
      [
        "여러 항목 선택",
        "관심 분야처럼 여러 개를 고르거나 모두 해제할 수 있을 때 써요. 한 가지만 고를 때는 라디오 그룹을 써요.",
      ],
      [
        "전체 선택",
        "일부만 선택했다면 전체 선택 칸에 가로선을 표시해요. 전체 선택은 개별 항목과 구분해 배치해요.",
      ],
    ],
    related: "radio-group",
    topic: "spacing",
    properties: [
      {
        name: "checked",
        type: 'boolean | "indeterminate"',
        defaultValue: "undefined",
        description: "일부만 선택한 전체 선택 칸에는 indeterminate를 전달해요.",
      },
      {
        name: "onCheckedChange",
        type: '(checked: boolean | "indeterminate") => void',
        defaultValue: "undefined",
        description: "선택한 항목 목록을 갱신할 때 새 값을 받아요.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "필수로 포함되는 항목처럼 선택을 바꿀 수 없을 때 써요.",
      },
      {
        name: "id",
        type: "string",
        defaultValue: "undefined",
        description: "항목 이름을 표시하는 label의 htmlFor와 연결해요.",
      },
    ],
  },
  "radio-group": {
    criteria: [
      [
        "한 항목만 선택",
        "배송지처럼 서로 배타적인 선택지를 한눈에 비교할 때 써요. 항목이 많으면 목록을 펼쳐 선택하게 해요.",
      ],
      [
        "설명과 선택지",
        "배송비나 도착일처럼 선택에 영향을 주는 정보는 해당 항목 이름 바로 아래에 둬요.",
      ],
    ],
    related: "select",
    topic: "layout",
    properties: [
      {
        name: "RadioGroup.value",
        type: "string | null",
        defaultValue: "undefined",
        description: "선택한 항목의 값을 그룹에 전달해요.",
      },
      {
        name: "RadioGroup.onValueChange",
        type: "(value: string) => void",
        defaultValue: "undefined",
        description: "새로 선택한 항목의 값을 받아요.",
      },
      {
        name: "RadioGroupItem.value",
        type: "string",
        description: "그룹 안에서 항목을 구분할 고유한 값이에요.",
      },
      {
        name: "RadioGroupItem.disabled",
        type: "boolean",
        defaultValue: "false",
        description: "선택할 수 없는 항목을 목록에 남겨요.",
      },
      {
        name: "RadioGroupItem.aria-describedby",
        type: "string",
        defaultValue: "undefined",
        description: "항목에 설명이 있으면 해당 설명의 id를 연결해요.",
      },
    ],
  },
  segment: {
    criteria: [
      [
        "같은 자료의 보기 전환",
        "읽는 중과 완독처럼 같은 목록을 다른 기준으로 볼 때 써요. 서로 다른 내용을 열 때는 탭을 써요.",
      ],
      [
        "짧은 선택지",
        "두세 가지 이름을 한 줄에서 비교할 수 있게 써요. 항목마다 설명이 필요하면 라디오 그룹으로 나열해요.",
      ],
    ],
    related: "tabs",
    topic: "state",
    properties: [
      {
        name: "label",
        type: "string",
        description: "독서 상태처럼 보기를 바꾸는 기준에 이름을 붙여요.",
      },
      {
        name: "options",
        type: "readonly string[]",
        description: "보기에 표시할 이름을 순서대로 넣어요.",
      },
      {
        name: "value",
        type: "string",
        description: "선택한 항목의 이름을 전달해요.",
      },
      {
        name: "onChange",
        type: "(value: string) => void",
        description: "선택이 확정되면 항목 이름을 받아요.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "선택을 유지한 채 보기 전환을 막아요.",
      },
    ],
  },
  input: {
    criteria: [
      [
        "한 줄에 담는 값",
        "검색어, 닉네임, 예약 번호처럼 짧은 값을 입력할 때 써요. 여러 문장이 필요하면 여러 줄 입력란을 써요.",
      ],
      [
        "입력값 확인",
        "닉네임처럼 길이 조건이 있으면 입력을 마친 뒤 확인해요. 잘못된 값은 남겨 두고 고칠 부분을 알려요.",
      ],
    ],
    related: "text-area",
    topic: "validation",
    properties: [
      {
        name: "value",
        type: "string | number | readonly string[]",
        defaultValue: "undefined",
        description: "입력값을 상위에서 관리해요. 예시에서는 문자열을 써요.",
      },
      {
        name: "onChange",
        type: "ChangeEventHandler<HTMLInputElement>",
        defaultValue: "undefined",
        description: "event.target.value로 바뀐 문자열을 받아요.",
      },
      {
        name: "onBlur",
        type: "FocusEventHandler<HTMLInputElement>",
        defaultValue: "undefined",
        description: "입력란에서 초점이 벗어날 때 닉네임 길이를 확인해요.",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: "undefined",
        description: "입력란이 비어 있을 때 짧은 예시를 보여줘요.",
      },
      {
        name: "readOnly",
        type: "boolean",
        defaultValue: "false",
        description: "예약 번호를 수정할 수 없게 하고 복사는 허용해요.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description:
          "아직 배정되지 않은 좌석 번호처럼 입력할 수 없는 칸에 써요.",
      },
      {
        name: "aria-invalid",
        type: 'boolean | "true" | "false" | "grammar" | "spelling"',
        defaultValue: "undefined",
        description: "검증에 실패한 입력란에 true를 전달해요.",
      },
    ],
  },
  "text-area": {
    criteria: [
      [
        "여러 줄이 필요한 내용",
        "배송 요청 사항처럼 문장을 나눠 쓸 때 사용해요. 짧은 제목은 한 줄로 입력해요.",
      ],
      [
        "글자 수 제한",
        "제한이 있으면 입력란 가까이에 현재 글자 수와 한도를 함께 보여줘요. 초과한 내용은 직접 고칠 수 있게 남겨요.",
      ],
    ],
    related: "input",
    topic: "validation",
    properties: [
      {
        name: "rows",
        type: "number",
        defaultValue: "undefined",
        description: "처음 보여줄 줄 수를 정해요. 예시에서는 3줄을 써요.",
      },
      {
        name: "value",
        type: "string | number | readonly string[]",
        defaultValue: "undefined",
        description: "줄바꿈을 포함한 내용을 상위에서 관리해요.",
      },
      {
        name: "onChange",
        type: "ChangeEventHandler<HTMLTextAreaElement>",
        defaultValue: "undefined",
        description: "입력할 때마다 event.target.value를 받아요.",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: "undefined",
        description: "어떤 내용을 적을지 짧게 예를 들어요.",
      },
      {
        name: "aria-invalid",
        type: 'boolean | "true" | "false" | "grammar" | "spelling"',
        defaultValue: "undefined",
        description: "글자 수가 한도를 넘으면 true를 전달해요.",
      },
      {
        name: "readOnly",
        type: "boolean",
        defaultValue: "false",
        description: "모임 안내처럼 내용을 읽고 복사만 할 수 있게 해요.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "입력과 수정을 막고 키보드 초점도 건너뛰어요.",
      },
    ],
  },
  select: {
    criteria: [
      [
        "정해진 목록에서 선택",
        "방문 시간처럼 정해진 값 하나를 고를 때 써요. 항목이 많아 이름으로 찾아야 하면 콤보 박스를 써요.",
      ],
      [
        "앞선 선택에 따라 바뀌는 목록",
        "도시를 바꾸면 이전에 선택한 구를 지워요. 도시를 고르기 전에는 구 목록을 열 수 없게 해요.",
      ],
    ],
    related: "combo-box",
    topic: "validation",
    properties: [
      {
        name: "Select.value",
        type: "string",
        defaultValue: "undefined",
        description:
          "선택한 항목의 값을 전달해요. 빈 문자열이면 안내 문구가 보여요.",
      },
      {
        name: "Select.onValueChange",
        type: "(value: string) => void",
        defaultValue: "undefined",
        description: "항목을 고르면 새 값을 받아요.",
      },
      {
        name: "Select.disabled",
        type: "boolean",
        defaultValue: "false",
        description: "목록 전체를 열 수 없게 해요.",
      },
      {
        name: "SelectItem.value",
        type: "string",
        description: "각 항목의 고유한 값을 지정해요.",
      },
      {
        name: "SelectItem.disabled",
        type: "boolean",
        defaultValue: "false",
        description: "마감된 시간처럼 고를 수 없는 항목에 써요.",
      },
      {
        name: "SelectValue.placeholder",
        type: "ReactNode",
        defaultValue: "undefined",
        description: "선택하기 전에 무엇을 골라야 하는지 알려요.",
      },
    ],
  },
  "input-otp": {
    criteria: [
      [
        "정해진 자리 수",
        "숫자로 된 인증번호의 길이가 정해져 있을 때 써요. 맨 앞의 0이 사라지지 않도록 문자열로 다뤄요.",
      ],
      [
        "오류와 만료",
        "번호를 모두 입력한 뒤 일치 여부를 확인해요. 유효 시간이 지났다면 새 번호를 받을 방법을 안내해요.",
      ],
    ],
    related: "input",
    topic: "validation",
    properties: [
      {
        name: "maxLength",
        type: "4 | 6",
        defaultValue: "6",
        description: "인증번호에 맞춰 네 자리 또는 여섯 자리를 보여줘요.",
      },
      {
        name: "value",
        type: "string",
        defaultValue: "undefined",
        description: "숫자 문자열을 상위에서 관리해요.",
      },
      {
        name: "onChange",
        type: "(value: string) => void",
        defaultValue: "undefined",
        description: "숫자만 남기고 정해진 길이로 제한한 값을 받아요.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "인증 시간이 지났을 때 입력을 막아요.",
      },
      {
        name: "autoComplete",
        type: "string",
        defaultValue: '"off"',
        description: "브라우저의 자동 완성 방식을 정해요.",
      },
      {
        name: "aria-invalid",
        type: 'boolean | "true" | "false" | "grammar" | "spelling"',
        defaultValue: "undefined",
        description: "입력한 번호가 일치하지 않으면 true를 전달해요.",
      },
    ],
  },
  tabs: {
    criteria: [
      [
        "관련된 내용 나누기",
        "예약일별 시간표처럼 같은 화면에서 번갈아 읽을 내용을 묶어요. 같은 목록의 조건만 바꾸려면 분할 선택을 써요.",
      ],
      [
        "탭 이름",
        "주간과 월간처럼 짧은 이름으로 내용을 구분해요. 탭마다 제목과 내용이 서로 맞는지 확인해요.",
      ],
    ],
    related: "segment",
    topic: "layout",
    properties: [
      {
        name: "Tabs.value",
        type: "string",
        defaultValue: "undefined",
        description: "현재 선택한 탭의 값을 상위에서 관리해요.",
      },
      {
        name: "Tabs.onValueChange",
        type: "(value: string) => void",
        defaultValue: "undefined",
        description: "탭을 바꾸면 선택한 값을 받아요.",
      },
      {
        name: "TabsList.variant",
        type: '"default" | "line"',
        defaultValue: '"default"',
        description: "채움형은 default, 밑줄형은 line을 써요.",
      },
      {
        name: "TabsTrigger.value",
        type: "string",
        description: "탭마다 고유한 값을 정해요.",
      },
      {
        name: "TabsContent.value",
        type: "string",
        description: "같은 값을 가진 탭에 내용을 연결해요.",
      },
      {
        name: "TabsTrigger.disabled",
        type: "boolean",
        defaultValue: "false",
        description: "예약이 마감된 날짜처럼 열 수 없는 탭에 써요.",
      },
    ],
  },
  "bottom-tab": {
    criteria: [
      [
        "주요 화면 이동",
        "홈과 검색처럼 어디서든 자주 찾는 화면을 아래에 배치해요. 한 화면 안에서 내용을 나눌 때는 일반 탭을 써요.",
      ],
      [
        "아이콘과 이름",
        "아이콘만으로 구분하기 어려우면 이름도 함께 보여줘요. 선택한 아이콘과 글자에는 같은 강조색을 써요.",
      ],
    ],
    related: "tabs",
    topic: "icons",
    properties: [
      {
        name: "controller",
        type: "ReturnType<typeof useBottomTabs>",
        description: "선택한 탭과 이동 동작을 관리하는 값을 전달해요.",
      },
      {
        name: "surface",
        type: '"solid" | "glass"',
        description: "배경을 지정해요. 상세 예시에서는 solid를 써요.",
      },
      {
        name: "showLabels",
        type: "boolean",
        defaultValue: "false",
        description:
          "아이콘 아래에 이름을 표시해요. 이 예시에서는 홈, 검색, 내 정보가 보여요.",
      },
      {
        name: "children",
        type: "(index: number) => ReactNode",
        description: "선택한 탭의 순서에 맞는 화면을 반환해요.",
      },
    ],
  },
  breadcrumbs: {
    criteria: [
      [
        "현재 위치와 상위 경로",
        "폴더처럼 여러 단계로 나뉜 곳에서 현재 위치를 보여줘요. 방문 순서 대신 상위 항목부터 나열해요.",
      ],
      [
        "긴 경로",
        "첫 항목과 바로 위 항목, 현재 위치를 남겨요. 가운데 경로는 말줄임표를 눌러 확인할 수 있게 해요.",
      ],
    ],
    related: "pagination",
    topic: "layout",
    properties: [
      {
        name: "items",
        type: "readonly string[]",
        description: "최상위부터 차례로 경로 이름을 넣어요.",
      },
      {
        name: "current",
        type: "number",
        description: "현재 위치의 순서를 0부터 세어 전달해요.",
      },
      {
        name: "onNavigate",
        type: "(index: number) => void",
        description: "상위 항목을 선택하면 해당 순서를 받아요.",
      },
      {
        name: "collapse",
        type: "boolean",
        defaultValue: "false",
        description: "경로가 네 단계 이상이면 중간 항목을 접어요.",
      },
    ],
  },
  pagination: {
    criteria: [
      [
        "페이지로 나눠 탐색",
        "글 목록처럼 전체 분량을 알고 특정 페이지로 돌아올 수 있을 때 써요. 게시판의 상위 경로는 브레드크럼으로 보여줘요.",
      ],
      [
        "현재 위치",
        "처음과 끝에서는 갈 수 없는 방향의 버튼을 비활성화해요. 화면이 좁아도 현재 쪽과 전체 쪽 수는 보여줘요.",
      ],
    ],
    related: "breadcrumbs",
    topic: "layout",
    properties: [
      {
        name: "page",
        type: "number",
        description: "현재 페이지 번호를 1부터 세어 전달해요.",
      },
      {
        name: "totalPages",
        type: "number",
        description: "전체 페이지 수를 전달해요.",
      },
      {
        name: "onPageChange",
        type: "(page: number) => void",
        description: "이동할 페이지 번호를 받아 목록을 바꿔요.",
      },
      {
        name: "compact",
        type: "boolean",
        defaultValue: "false",
        description: "목록 미리보기처럼 좁은 곳에서 간격을 줄여요.",
      },
    ],
  },
  stepper: {
    criteria: [
      [
        "순서가 있는 작업",
        "신청처럼 앞에서 입력한 정보가 다음 단계에 필요할 때 써요. 순서와 관계없이 둘러보는 내용은 탭으로 나눠요.",
      ],
      [
        "이전 단계 수정",
        "확인 단계에서 잘못된 항목만 고칠 수 있게 해요. 다른 단계에 입력한 값은 유지해요.",
      ],
    ],
    related: "tabs",
    topic: "validation",
    properties: [
      {
        name: "label",
        type: "string",
        description: "단계 목록에 신청이나 예약처럼 작업 이름을 붙여요.",
      },
      {
        name: "steps",
        type: "readonly Step[]",
        description: "단계 이름과 내용을 진행 순서에 맞춰 넣어요.",
      },
      {
        name: "Step.label",
        type: "string",
        description: "이름, 장소처럼 단계마다 다른 이름을 지정해요.",
      },
      {
        name: "Step.content",
        type: "ReactNode",
        description: "해당 단계의 입력란이나 확인할 내용을 넣어요.",
      },
      {
        name: "Step.ready",
        type: "boolean",
        defaultValue: "undefined",
        description: "false이면 다음 단계로 넘어갈 수 없어요.",
      },
      {
        name: "Step.hideHeading",
        type: "boolean",
        defaultValue: "undefined",
        description: "입력란에 같은 이름이 있으면 단계 제목을 숨겨요.",
      },
      {
        name: "summary",
        type: "ReactNode",
        description: "마지막 단계를 마친 뒤 보여줄 내용을 넣어요.",
      },
      {
        name: "onReset",
        type: "() => void",
        defaultValue: "undefined",
        description: "처음으로 돌아갈 때 입력값도 초기화해요.",
      },
    ],
  },
  accordion: {
    criteria: [
      [
        "필요한 설명만 열기",
        "자주 묻는 질문처럼 제목을 보고 필요한 내용을 찾아 읽을 때 써요. 제목만으로 답의 범위를 짐작할 수 있게 적어요.",
      ],
      [
        "여러 항목 비교",
        "두 답을 나란히 읽어야 할 때는 여러 항목을 열어 둬요. 하나만 읽는다면 다른 항목을 접어 길이를 줄여요.",
      ],
    ],
    related: "tabs",
    topic: "layout",
    properties: [
      {
        name: "Accordion.type",
        type: '"single" | "multiple"',
        description: "한 번에 한 항목 또는 여러 항목을 열 수 있게 해요.",
      },
      {
        name: "Accordion.defaultValue",
        type: "string | string[]",
        defaultValue: "undefined",
        description:
          "처음 열 항목의 값이에요. 여러 항목을 열 때는 배열로 전달해요.",
      },
      {
        name: "Accordion.collapsible",
        type: "boolean",
        defaultValue: "false",
        description: "single에서 열린 항목을 다시 눌러 모두 접을 수 있게 해요.",
      },
      {
        name: "AccordionItem.value",
        type: "string",
        description: "각 항목을 구분할 고유한 값을 넣어요.",
      },
      {
        name: "AccordionItem.disabled",
        type: "boolean",
        defaultValue: "false",
        description: "아직 공개하지 않은 항목은 열 수 없게 해요.",
      },
    ],
  },
  command: {
    criteria: [
      [
        "명령 찾기",
        "독서 노트에서 날짜를 표시하거나 글을 정렬하는 작업을 이름으로 찾아 실행할 때 써요. 글 자체를 찾을 때는 검색창을 써요.",
      ],
      [
        "검색어와 명령 이름",
        "자주 쓰는 표현을 검색어로 연결해요. 결과가 없다면 검색어를 바꾸거나 지울 방법을 제공해요.",
      ],
    ],
    related: "search-field",
    topic: "writing",
    properties: [
      {
        name: "Command.label",
        type: "string",
        defaultValue: "undefined",
        description: "명령 목록의 용도를 보조 기술에 알려요.",
      },
      {
        name: "Command.filter",
        type: "(value: string, search: string, keywords?: string[]) => number",
        defaultValue: "undefined",
        description: "검색어와 명령의 일치도를 0부터 1 사이의 값으로 정해요.",
      },
      {
        name: "CommandInput.value",
        type: "string",
        defaultValue: "undefined",
        description: "입력한 검색어를 상위에서 관리해요.",
      },
      {
        name: "CommandInput.onValueChange",
        type: "(value: string) => void",
        defaultValue: "undefined",
        description: "검색어가 달라질 때 새 값을 받아요.",
      },
      {
        name: "CommandInput.onClear",
        type: "() => void",
        defaultValue: "undefined",
        description: "검색어를 지울 동작을 연결하면 지우기 버튼이 보여요.",
      },
      {
        name: "CommandItem.value",
        type: "string",
        defaultValue: "undefined",
        description: "명령마다 구분할 수 있는 값을 지정해요.",
      },
      {
        name: "CommandItem.keywords",
        type: "string[]",
        defaultValue: "undefined",
        description: "명령 이름 외에 함께 검색할 표현을 넣어요.",
      },
      {
        name: "CommandItem.onSelect",
        type: "(value: string) => void",
        defaultValue: "undefined",
        description: "명령을 선택하면 실행할 동작을 연결해요.",
      },
      {
        name: "CommandDialog.open",
        type: "boolean",
        description: "명령 팔레트가 열려 있는지 정해요.",
      },
      {
        name: "CommandDialog.onOpenChange",
        type: "(open: boolean) => void",
        description: "팔레트를 열거나 닫을 때 새 값을 받아요.",
      },
      {
        name: "CommandDialog.trigger",
        type: "ReactElement",
        description: "명령 팔레트를 여는 버튼을 넣어요.",
      },
    ],
  },
  toast: {
    criteria: [
      [
        "잠시 보여줄 결과",
        "복사나 저장처럼 작업이 끝난 뒤 확인만 하면 되는 결과에 써요. 계속 읽어야 할 안내는 화면에 남겨요.",
      ],
      [
        "실행 취소",
        "북마크 삭제처럼 되돌릴 수 있는 작업에는 실행 취소를 넣어요. 되돌릴 수 없는 작업은 실행 전에 확인해요.",
      ],
    ],
    related: "alert",
    topic: "writing",
    properties: [
      {
        name: "message",
        type: "string",
        description: "무엇을 완료했는지 한 문장으로 알려요.",
      },
      {
        name: "origin",
        type: "HTMLElement",
        description:
          "알림을 띄운 요소를 전달해요. 닫을 때 초점을 돌려줄 위치예요.",
      },
      {
        name: "tone",
        type: '"info" | "success" | "warning" | "danger"',
        defaultValue: '"info"',
        description: "결과의 의미에 맞는 색과 아이콘을 선택해요.",
      },
      {
        name: "duration",
        type: "number",
        defaultValue: "4000",
        description: "알림을 보여줄 시간을 밀리초로 지정해요.",
      },
      {
        name: "onUndo",
        type: "() => void",
        defaultValue: "undefined",
        description: "실행 취소 버튼을 표시하고 되돌릴 동작을 연결해요.",
      },
    ],
  },
  alert: {
    criteria: [
      [
        "계속 확인할 안내",
        "휴관이나 예약 마감처럼 다음 행동에 영향을 주는 정보를 관련 내용 가까이에 둬요. 짧은 완료 알림에는 토스트를 써요.",
      ],
      [
        "다음 행동",
        "예약 시간이 마감됐다면 이용할 수 있는 다른 시간을 알려요. 바로 변경할 수 있을 때만 버튼을 붙여요.",
      ],
    ],
    related: "toast",
    topic: "writing",
    properties: [
      {
        name: "Alert.variant",
        type: '"info" | "success" | "warning" | "danger"',
        defaultValue: '"info"',
        description: "안내의 의미에 맞는 색과 아이콘을 정해요.",
      },
      {
        name: "AlertTitle.children",
        type: "ReactNode",
        defaultValue: "undefined",
        description: "무슨 일이 일어났는지 짧은 제목으로 알려요.",
      },
      {
        name: "AlertDescription.children",
        type: "ReactNode",
        defaultValue: "undefined",
        description: "고칠 내용이나 다음 행동을 설명해요.",
      },
      {
        name: "AlertAction.children",
        type: "ReactNode",
        defaultValue: "undefined",
        description: "같은 자리에서 조치할 수 있을 때 버튼을 넣어요.",
      },
    ],
  },
  "progress-bar": {
    criteria: [
      [
        "완료까지 남은 작업",
        "파일 전송처럼 완료를 향해 진행되는 작업에 써요. 저장 공간의 사용량은 미터로 표시해요.",
      ],
      [
        "전체 분량을 모를 때",
        "파일 수를 확인하는 동안에는 진행률 대신 작업 이름을 보여줘요. 전체 분량을 알게 되면 퍼센트를 표시해요.",
      ],
    ],
    related: "meter",
    topic: "data-visualization",
    properties: [
      {
        name: "value",
        type: "number | null",
        defaultValue: "null",
        description: "완료한 양을 전달해요. 전체 분량을 모르면 null을 써요.",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "100",
        description: "전체 분량을 지정해요. 완료한 양과 같은 단위로 맞춰요.",
      },
      {
        name: "label",
        type: "string",
        defaultValue: "undefined",
        description:
          "파일 전송처럼 작업 이름을 표시해요. 이름 옆에 진행률도 보여요.",
      },
      {
        name: "aria-valuetext",
        type: "string",
        defaultValue: "undefined",
        description:
          "수치를 아직 알 수 없을 때 확인 중처럼 현재 작업을 알려요.",
      },
    ],
  },
  meter: {
    criteria: [
      [
        "사용량과 한도",
        "저장 공간이나 예산처럼 한도 안에서 얼마나 썼는지 비교해요. 끝날 때까지 기다리는 작업에는 진행률 막대를 써요.",
      ],
      [
        "한도에 가까워질 때",
        "주의를 알릴 지점을 표시해요. 한도를 넘으면 막대는 가득 채우고 초과한 양을 숫자로 알려요.",
      ],
    ],
    related: "progress-bar",
    topic: "data-visualization",
    properties: [
      {
        name: "value",
        type: "number",
        description:
          "현재 사용한 양을 전달해요. 한도를 넘은 값도 전달할 수 있어요.",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "100",
        description: "사용량을 비교할 기준을 정해요.",
      },
      {
        name: "warning",
        type: "number",
        defaultValue: "0.8",
        description: "주의 표시를 시작할 비율이에요. 0부터 1 사이로 지정해요.",
      },
      {
        name: "unit",
        type: "string",
        defaultValue: '""',
        description: "사용량과 한도 뒤에 붙일 단위를 지정해요.",
      },
      {
        name: "aria-label",
        type: "string",
        defaultValue: "undefined",
        description: "저장 공간처럼 무엇을 측정하는지 이름을 붙여요.",
      },
    ],
  },
  skeleton: {
    criteria: [
      [
        "불러올 내용의 자리",
        "글 목록처럼 제목과 썸네일의 배치를 미리 알 때 써요. 실제 내용이 들어와도 주변 요소가 밀리지 않게 크기를 맞춰요.",
      ],
      [
        "기다리는 동안",
        "불러오는 중에는 빈 목록 안내를 보여주지 않아요. 요청이 끝난 뒤 결과가 없을 때 빈 상태를 표시해요.",
      ],
    ],
    related: "progress-bar",
    topic: "layout",
    properties: [
      {
        name: "className",
        type: "string",
        defaultValue: "undefined",
        description: "실제 썸네일과 글줄에 맞춰 크기와 모양을 지정해요.",
      },
      {
        name: "asSpan",
        type: "boolean",
        defaultValue: "undefined",
        description:
          "문장 안에 넣을 때 span으로 표시해요. 생략하면 div를 써요.",
      },
      {
        name: "data-static",
        type: "boolean",
        defaultValue: "undefined",
        description:
          "움직임을 멈출 때만 true를 전달해요. false를 넣어도 속성이 남으면 정지해요.",
      },
    ],
  },
  "empty-state": {
    criteria: [
      [
        "처음 비어 있는 목록",
        "저장한 글이 없다면 무엇을 모을 수 있는지 한 문장으로 알려요. 첫 항목을 추가할 방법을 함께 보여줘요.",
      ],
      [
        "검색 결과가 없을 때",
        "검색어와 조건을 그대로 보여줘요. 검색어 지우기나 기간 넓히기처럼 결과를 다시 찾을 수 있는 행동을 제안해요.",
      ],
    ],
    related: "search-field",
    topic: "writing",
    properties: [
      {
        name: "EmptyMedia.variant",
        type: '"default" | "icon"',
        defaultValue: '"default"',
        description: "상징 아이콘에 배경을 더하려면 icon을 써요.",
      },
      {
        name: "EmptyTitle.children",
        type: "ReactNode",
        defaultValue: "undefined",
        description: "무엇이 비어 있는지 제목으로 알려요.",
      },
      {
        name: "EmptyDescription.children",
        type: "ReactNode",
        defaultValue: "undefined",
        description: "목록을 채우거나 다시 찾는 방법을 알려요.",
      },
      {
        name: "EmptyContent.children",
        type: "ReactNode",
        defaultValue: "undefined",
        description: "검색어를 지우거나 조건을 바꿀 버튼을 넣어요.",
      },
    ],
  },
} satisfies Partial<Record<ComponentId, DetailGuide>>
