import type { ComponentId } from "@/config/component-menu"

import type { DetailGuide, Property } from "./detail-guide-data"

function property(
  name: string,
  type: string,
  description: string,
  defaultValue?: string
): Property {
  return { name, type, description, defaultValue }
}

const chartLabel = property(
  "label",
  "string",
  "차트에서 비교하는 내용을 이름으로 알려요."
)
const chartUnit = property(
  "unit",
  "string",
  "숫자 뒤에 붙일 단위를 정해요.",
  '"건"'
)
const compact = property(
  "compact",
  "boolean",
  "목록 미리보기에 맞게 크기를 줄여요.",
  "false"
)

export const dataGuides = {
  calendar: {
    criteria: [
      [
        "한 달을 함께 볼 때",
        "휴관일을 피해 방문일을 고를 때는 달력을 펼쳐 두면 요일과 빈 날짜를 함께 살펴볼 수 있어요.",
      ],
      [
        "날짜를 바로 입력할 때",
        "생일처럼 날짜를 이미 알고 있으면 직접 입력할 수 있는 Date Picker를 써요.",
      ],
    ],
    related: "date-picker",
    topic: "state",
    properties: [
      property(
        "mode",
        '"single" | "range"',
        "하루 또는 연속된 기간을 선택해요.",
        '"single"'
      ),
      property(
        "selected",
        "Date | DateRange",
        "선택한 날짜를 전달해요. 기간은 시작일과 종료일을 묶어 관리해요.",
        "undefined"
      ),
      property(
        "onSelect",
        "((day: Date) => void) | ((range: DateRange) => void)",
        "기간의 첫날을 고르면 from만, 마지막 날까지 고르면 from과 to를 받아요."
      ),
      property(
        "label",
        "string",
        "달력의 용도를 보조 기술에 알려요.",
        '"날짜 선택"'
      ),
      property(
        "defaultMonth",
        "Date",
        "선택한 날짜가 없을 때 처음 열리는 달을 정해요. 생략하면 이번 달을 열어요.",
        "undefined"
      ),
      property(
        "min, max",
        "Date",
        "선택할 수 있는 첫날과 마지막 날을 정해요.",
        "undefined"
      ),
      property(
        "disabled",
        "(day: Date) => boolean",
        "휴관일처럼 선택을 막을 날짜에 true를 반환해요.",
        "undefined"
      ),
      property(
        "autoFocus",
        "boolean",
        "처음 열 때 선택한 날짜에 초점을 옮겨요.",
        "undefined"
      ),
    ],
  },
  "time-field": {
    criteria: [
      [
        "예약 시간",
        "상담이 15분마다 시작되면 분 간격을 15로 정하고 예약 가능한 시간대를 입력 전에 알려줘요.",
      ],
      [
        "오전과 오후",
        "오전·오후를 구분해 보여줘도 저장할 값은 24시간 형식으로 통일해요. 정오는 12:00, 자정은 00:00이에요.",
      ],
    ],
    related: "date-picker",
    topic: "validation",
    properties: [
      property(
        "label",
        "string",
        "상담 시작 시각처럼 입력할 시간의 용도를 알려요."
      ),
      property("value", "string", "확정한 시간을 HH:mm 형식으로 전달해요."),
      property(
        "onChange",
        "(time: string) => void",
        "시간이 바뀌면 HH:mm 형식의 값을 받아요."
      ),
      property(
        "hourCycle",
        "12 | 24",
        "12를 지정하면 오전·오후를 선택할 수 있어요.",
        "24"
      ),
      property(
        "min",
        "string",
        "선택할 수 있는 가장 이른 시각이에요.",
        '"00:00"'
      ),
      property(
        "max",
        "string",
        "선택할 수 있는 가장 늦은 시각이에요.",
        '"23:59"'
      ),
      property(
        "minuteStep",
        "number",
        "분을 조절하는 간격이에요. 15라면 매시 0분, 15분, 30분, 45분을 골라요.",
        "1"
      ),
    ],
  },
  "number-value": {
    criteria: [
      [
        "수치 비교",
        "무게를 0.5kg 단위로 비교할 때는 2kg도 2.0kg으로 표시해 자릿수를 맞춰요.",
      ],
      [
        "값이 바뀔 때",
        "수량을 조절할 때는 증감 방향에 맞춰 숫자를 움직여요. 거래 내역처럼 여러 수치를 읽을 때는 고정해요.",
      ],
    ],
    related: "kpi",
    topic: "data-visualization",
    properties: [
      property(
        "value",
        "number | null | undefined",
        "숫자를 전달해요. 값이 없으면 ‘값 없음’으로 표시해요."
      ),
      property("unit", "string", "숫자 뒤에 kg, 명 같은 단위를 붙여요.", '""'),
      property(
        "digits",
        "number",
        "소수 자릿수를 0부터 20까지 정해요. 생략하면 통화별 기본 자릿수나 정수로 보여줘요.",
        "undefined"
      ),
      property(
        "currency",
        "string",
        "KRW, USD처럼 세 글자 통화 코드를 지정해요.",
        "undefined"
      ),
      property(
        "motion",
        '"none" | "roll" | "count" | "slot"',
        "고정 표시, 증감 방향 이동, 목표값까지 세기, 자리별 전환 중에서 골라요.",
        '"none"'
      ),
      property(
        "size",
        '"inline" | "medium" | "large"',
        "본문 안에서는 inline, 대표 수치는 large로 보여줘요.",
        '"large"'
      ),
    ],
  },
  kpi: {
    criteria: [
      [
        "비교 기준",
        "오늘의 방문자 수 옆에 ‘어제 대비’를 표시해 변화량을 어떤 기간과 비교했는지 알려요.",
      ],
      [
        "개선 방향",
        "응답 시간은 줄어들수록 좋아요. 화살표는 증감 방향을, 배지 색은 개선 여부를 나타내요.",
      ],
    ],
    related: "number-value",
    topic: "data-visualization",
    properties: [
      property(
        "trend",
        "readonly { label: string; value: number }[]",
        "날짜와 값을 시간순으로 넣어요. 두 점부터 추이선을 표시하며 마지막 값은 현재값과 맞춰요.",
        "undefined"
      ),
      property("label", "string", "방문자 수처럼 지표의 이름을 정해요."),
      property("value", "number", "현재 기간의 수치예요."),
      property(
        "previous",
        "number",
        "비교할 기간의 수치예요. 두 값을 같은 자릿수로 반올림한 뒤 차이를 구해요."
      ),
      property("unit", "string", "현재 값과 변화량에 같은 단위를 붙여요."),
      property(
        "period",
        "string",
        "‘지난주’를 넣으면 ‘지난주 대비’로 보여줘요."
      ),
      property(
        "better",
        '"up" | "down"',
        "증가가 개선이면 up, 감소가 개선이면 down을 지정해요."
      ),
      property(
        "digits",
        "number",
        "수치와 변화량의 소수 자릿수를 맞춰요.",
        "0"
      ),
    ],
  },
  table: {
    criteria: [
      [
        "값을 비교할 때",
        "주문 내역에서 금액을 비교할 때는 숫자를 오른쪽에 맞추고, 표시한 문자열 대신 실제 금액으로 정렬해요.",
      ],
      [
        "셀을 바꿀 때",
        "여러 행을 조회하거나 고를 때는 표를 써요. 셀에서 이름을 바로 고쳐야 한다면 Data Grid가 적합해요.",
      ],
    ],
    related: "data-grid",
    topic: "layout",
    properties: [
      property("label", "string", "표의 내용을 설명하는 이름이에요."),
      property(
        "rows",
        "Row[]",
        "각 행에 고유한 문자열 id를 넣어요. 정렬해도 같은 행을 선택할 수 있어요."
      ),
      property(
        "columns",
        "Column<Row>[]",
        "열 제목은 label, 셀 내용은 render로 정해요. sortBy를 지정하면 정렬할 수 있어요."
      ),
      property("selected", "string[]", "선택한 행의 ID 목록을 전달해요.", "[]"),
      property(
        "onSelect",
        "(ids: string[]) => void",
        "선택이 바뀌면 새 ID 목록을 받아요. 지정하면 선택 칸이 보여요.",
        "undefined"
      ),
      property(
        "rowLabel",
        "(row: Row) => string",
        "행의 체크박스에 책 제목처럼 알아보기 쉬운 이름을 붙여요.",
        "undefined"
      ),
      property(
        "footer",
        "ReactNode",
        "표 아래에 선택한 항목의 합계 등을 표시해요.",
        "undefined"
      ),
    ],
  },
  "data-grid": {
    criteria: [
      [
        "여러 행을 편집할 때",
        "재고 목록에서 상품 이름을 연달아 수정할 때는 셀 안에서 바로 편집하고 원래 위치로 돌아오게 해요.",
      ],
      [
        "입력이 잘못됐을 때",
        "이름을 비운 채 저장하면 해당 셀 아래에 오류를 보여줘요. 다른 행의 선택과 정렬은 유지해요.",
      ],
    ],
    related: "table",
    topic: "validation",
    properties: [
      property("label", "string", "편집할 목록의 이름을 알려요."),
      property(
        "rows",
        "GridRow[]",
        "각 행에 고유한 id와 name, status를 문자열로 전달해요."
      ),
      property(
        "onCommit",
        "(id: string, name: string) => void",
        "수정한 행의 ID와 새 이름을 받아 상위 목록을 갱신해요."
      ),
      property(
        "selectable",
        "boolean",
        "행별 체크박스와 전체 선택을 보여줘요.",
        "false"
      ),
      property("editable", "boolean", "이름을 편집할 수 있게 해요.", "true"),
      property("nameLabel", "string", "이름 열의 제목을 바꿔요.", '"이름"'),
      property("statusLabel", "string", "상태 열의 제목을 바꿔요.", '"상태"'),
      property(
        "statusTone",
        '(status: string) => ComponentProps<typeof Badge>["tone"]',
        "각 상태에 맞는 배지 색을 정해요.",
        "undefined"
      ),
    ],
  },
  "bar-chart": {
    criteria: [
      [
        "항목별 크기",
        "매장별 매출을 비교할 때는 모든 막대를 같은 기준선에서 시작해요. 이름이 길면 가로로 배치해요.",
      ],
      [
        "증가와 감소",
        "재고가 늘거나 줄면 0을 기준으로 반대 방향에 막대를 그려요. 값이 없을 때는 대시로 표시해요.",
      ],
    ],
    related: "line-chart",
    topic: "data-visualization",
    properties: [
      chartLabel,
      property(
        "items",
        "{ label: string; value: number | null }[]",
        "항목마다 이름과 수치를 하나씩 넣어요. 누락된 값에는 null을 써요."
      ),
      property(
        "orientation",
        '"horizontal" | "vertical"',
        "가로 또는 세로로 막대를 배치해요.",
        '"vertical"'
      ),
      property(
        "highlight",
        "string",
        "강조할 항목의 이름을 지정하면 나머지 막대가 옅어져요.",
        "undefined"
      ),
      chartUnit,
      property(
        "size",
        '"default" | "compact"',
        "좁은 공간에서는 compact로 높이를 줄여요.",
        '"default"'
      ),
    ],
  },
  "pie-chart": {
    criteria: [
      [
        "구성비",
        "한 달 지출을 식비와 교통비처럼 나눌 때는 전체 금액에서 각 항목이 차지하는 비율을 보여줘요.",
      ],
      [
        "목표 달성률",
        "팀마다 목표가 다르면 각자의 목표를 기준으로 달성률을 계산해요. 가장 낮은 항목부터 살펴볼 수 있어요.",
      ],
    ],
    related: "bar-chart",
    topic: "data-visualization",
    properties: [
      chartLabel,
      property(
        "items",
        "PieItem[]",
        "1~5개 항목에 label과 0 이상의 value를 넣어요. 목표를 비교할 때는 양수인 target도 필요해요."
      ),
      property(
        "mode",
        '"share" | "goals"',
        "전체에서 차지하는 비율이나 항목별 목표 달성률을 보여줘요.",
        '"share"'
      ),
      chartUnit,
      compact,
    ],
  },
  "radar-chart": {
    criteria: [
      [
        "여러 특성 비교",
        "두 제품의 다섯 가지 특성을 같은 척도로 평가할 때는 축의 순서와 만점을 통일해요.",
      ],
      [
        "정확한 점수 확인",
        "두 점수가 비슷하면 면적만으로 차이를 읽기 어려워요. 항목별 점수를 함께 보여줘요.",
      ],
    ],
    related: "bar-chart",
    topic: "data-visualization",
    properties: [
      chartLabel,
      property("axes", "string[]", "비교할 항목 이름을 다섯 개 넣어요."),
      property(
        "series",
        "{ label: string; scores: number[] }[]",
        "대상은 한두 개로 두고 축 순서대로 점수 다섯 개를 전달해요."
      ),
      property(
        "max",
        "number",
        "각 축의 만점을 정해요. 점수는 0부터 만점까지예요.",
        "5"
      ),
      compact,
    ],
  },
  "github-contributions": {
    criteria: [
      [
        "활동 패턴",
        "주마다 어느 요일에 활동이 많았는지 보려면 하루를 한 칸으로, 한 주를 한 열로 표시해요.",
      ],
      [
        "기록이 비어 있을 때",
        "수집하지 못한 날은 사선으로 표시해 활동이 0건인 날과 구분해요. 날짜별 건수도 확인할 수 있게 해요.",
      ],
    ],
    related: "line-chart",
    topic: "data-visualization",
    properties: [
      property(
        "days",
        "Activity[]",
        "날짜는 YYYY-MM-DD, 활동량은 level 0~4로 전달해요. 기록이 없으면 count에 null을 넣어요."
      ),
      property(
        "month",
        "string",
        "02처럼 두 자리로 지정한 월을 강조해요.",
        "undefined"
      ),
      property(
        "selectedDate",
        "string",
        "외부에서 선택한 날짜를 YYYY-MM-DD 형식으로 전달해요.",
        "undefined"
      ),
      property(
        "onDay",
        "(activity: Activity) => void",
        "날짜를 선택하면 해당 날짜와 건수, 활동 단계를 받아요.",
        "undefined"
      ),
      property("compact", "boolean", "최근 14주만 표시해요.", "false"),
    ],
  },
  map: {
    criteria: [
      [
        "장소의 위치 비교",
        "공원 안에서 가까운 시설을 찾을 때는 지도 위에 이름과 위치를 함께 표시해요.",
      ],
      [
        "장소가 모여 있을 때",
        "표시가 가까우면 이름이 겹칠 수 있어요. 지도 아래에 목록을 함께 두고 같은 장소를 선택하게 해요.",
      ],
    ],
    related: "list-view",
    topic: "layout",
    properties: [
      property(
        "regions",
        "Region[]",
        "지역별 name과 places를 전달해요. 장소의 x, y는 왼쪽 위에서부터의 백분율이에요."
      ),
      property(
        "showList",
        "boolean",
        "지도 아래에 장소 선택 목록을 보여줘요.",
        "false"
      ),
      property(
        "onSelect",
        "(place: Place) => void",
        "지도나 목록에서 고른 장소를 전달해요.",
        "undefined"
      ),
    ],
  },
  markdown: {
    criteria: [
      [
        "문서 읽기",
        "제목과 목록, 표가 함께 있는 글을 읽을 때 써요. 원문을 수정해야 한다면 Rich Text Editor를 써요.",
      ],
      [
        "코드와 설명",
        "코드는 언어를 지정한 블록에 담고 설명은 밖에 둬요. 복사할 때 실행에 필요한 부분만 가져갈 수 있어요.",
      ],
    ],
    related: "rich-text-editor",
    topic: "typography",
    properties: [
      property(
        "value",
        "string",
        "마크다운 원문을 전달해요. 표와 할 일 목록을 지원하고 HTML은 건너뛰어요."
      ),
      property(
        "paper",
        "boolean",
        "본문에 별도 배경과 안쪽 여백을 더해요.",
        "false"
      ),
    ],
  },
  "streaming-text": {
    criteria: [
      [
        "긴 문장을 읽을 때",
        "답변을 한 단어씩 보여줄 때는 읽던 자리에서 멈추고 이어 볼 수 있게 해요.",
      ],
      [
        "문단이 바뀔 때",
        "문장 사이의 줄바꿈을 유지해요. 원문을 교체하면 이전 문장의 재생 위치를 초기화해요.",
      ],
    ],
    related: "chat-message",
    topic: "motion",
    properties: [
      property("text", "string", "재생할 문장이나 여러 문단을 전달해요."),
      property(
        "interval",
        "number",
        "단어가 나타나는 간격을 밀리초로 정해요. 최소 40ms예요.",
        "220"
      ),
      property(
        "compact",
        "boolean",
        "목록에서는 문장의 앞부분부터 보여줘요.",
        "false"
      ),
    ],
  },
  "prompt-input": {
    criteria: [
      [
        "첨부 파일",
        "전송 전에 파일 이름을 보여주고 각 파일을 따로 뺄 수 있게 해요. 같은 이름으로 다시 고르면 마지막 파일을 써요.",
      ],
      [
        "응답 중단과 재시도",
        "응답을 중지하거나 전송에 실패하면 초안과 첨부를 유지해요. 다시 보내기 전에 내용을 수정할 수 있어요.",
      ],
    ],
    related: "speech-input",
    topic: "feedback",
    properties: [
      property(
        "onSend",
        "(message: PromptMessage, signal: AbortSignal) => Promise<string>",
        "본문, 첨부 파일, 답변 방식을 받아요. 중지 신호를 받으면 요청을 취소해요."
      ),
      property("initialText", "string", "처음에 보여줄 초안이에요.", '""'),
      property(
        "initialAnswer",
        "string",
        "처음부터 보여줄 답변이에요.",
        "undefined"
      ),
      property(
        "followUps",
        "readonly string[]",
        "답변 다음에 제안할 질문이에요. 고른 질문은 보내기 전에 고칠 수 있어요.",
        "undefined"
      ),
      property(
        "suggestion",
        "string",
        "한 번 눌러 입력할 수 있는 질문을 제안해요.",
        "undefined"
      ),
      property(
        "chooseMode",
        "boolean",
        "‘간단히’와 ‘자세히’ 중 답변 방식을 선택할 수 있게 해요.",
        "undefined"
      ),
    ],
  },
  "agent-progress": {
    criteria: [
      [
        "여러 단계의 작업",
        "일정을 공유하기 전에 어떤 단계를 마쳤는지 알려요. 단계별 결과는 필요할 때 펼쳐 읽을 수 있게 해요.",
      ],
      [
        "실행 전 확인",
        "승인을 받기 전에는 공유 대상과 시간을 알려요. 실패하면 끝난 단계는 유지하고 해당 단계부터 다시 시도해요.",
      ],
    ],
    related: "progress-bar",
    topic: "feedback",
    properties: [
      property("title", "string", "작업 전체를 설명하는 제목이에요."),
      property(
        "steps",
        "readonly Stage[]",
        "단계별 title과 detail을 넣어요. 승인·오류 안내는 notice, 완료 결과는 result에 담아요."
      ),
      property(
        "completed",
        "number",
        "끝난 단계 수예요. 다음 단계에 현재 상태를 표시해요."
      ),
      property(
        "phase",
        '"running" | "approval" | "stopped" | "failed"',
        "진행, 승인 대기, 중지, 실패 중 현재 상태를 정해요.",
        '"running"'
      ),
      property(
        "onAction",
        "(action: AgentAction) => void",
        "승인, 거절, 중지, 재시도 등 사용자의 선택을 받아 상태를 갱신해요.",
        "undefined"
      ),
      property(
        "compact",
        "boolean",
        "진행률과 단계 이름은 유지하고 세부 설명과 작업 버튼은 숨겨요.",
        "false"
      ),
    ],
  },
  "speech-input": {
    criteria: [
      [
        "음성 메모",
        "녹음한 내용을 다시 듣고 취소하거나 메모에 추가할 수 있게 해요. 마이크 사용 권한은 녹음을 시작할 때 요청해요.",
      ],
      [
        "받아쓰기",
        "예시 문장을 초안에 넣기 전에 내용을 먼저 보여줘요. 기존 초안은 유지하고 새 문장은 다음 줄에 추가해요.",
      ],
    ],
    related: "audio-player",
    topic: "state",
    properties: [
      property(
        "mode",
        '"recording" | "demo" | "sample" | "devices"',
        "직접 녹음, 샘플 음성, 예문 받아쓰기, 입력 장치 선택 중에서 골라요.",
        '"recording"'
      ),
      property(
        "onAccept",
        "(value: Blob | string) => void",
        "확정한 음성은 Blob으로, 받아쓰기 예문은 문자열로 전달해요.",
        "undefined"
      ),
      property(
        "compact",
        "boolean",
        "마이크를 켜지 않고 녹음 중인 모양만 보여줘요.",
        "false"
      ),
    ],
  },
  "audio-player": {
    criteria: [
      [
        "녹음 확인",
        "짧은 음성 메모에서는 재생과 구간 이동을 앞에 둬요. 긴 강의에서는 속도 선택도 함께 제공해요.",
      ],
      [
        "현재 위치",
        "소리의 크기를 알면 파형을 보여줘요. 파형이 없어도 재생 위치와 전체 길이를 확인할 수 있어야 해요.",
      ],
    ],
    related: "speech-input",
    topic: "state",
    properties: [
      property(
        "source",
        "Blob",
        "녹음한 음성이나 오디오 파일을 전달해요. 생략하면 빗소리 샘플을 써요.",
        "undefined"
      ),
      property(
        "title",
        "string",
        "재생할 음원의 이름을 보여줘요.",
        "undefined"
      ),
      property(
        "duration",
        "number",
        "파일 정보를 읽기 전에 표시할 길이를 초 단위로 전달해요.",
        "undefined"
      ),
      property(
        "peaks",
        "readonly number[]",
        "구간별 소리 크기를 0부터 1까지의 값으로 전달해요.",
        "undefined"
      ),
      property(
        "speed",
        "boolean",
        "0.5배부터 2배까지 재생 속도를 선택할 수 있게 해요.",
        "undefined"
      ),
      property(
        "filePicker",
        "boolean",
        "기기에 있는 오디오 파일을 직접 고르는 화면을 열어요.",
        "undefined"
      ),
      property(
        "compact",
        "boolean",
        "오디오를 불러오지 않고 재생 화면만 보여줘요.",
        "undefined"
      ),
    ],
  },
} satisfies Partial<Record<ComponentId, DetailGuide>>
