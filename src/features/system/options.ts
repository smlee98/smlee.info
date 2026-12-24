export type Value = string | number | boolean
export type Values = Record<string, Value>
export type Fields = Record<string, [label: string, initial: Value, ...Value[]]>
export const options: Record<string, Fields> = {
  "check-result": { variant: ["완료 효과", "ring", "pop"] },
  "scroll-header": { progress: ["읽기 진행률", true, false] },
  marquee: { direction: ["방향", "forward", "reverse", "cross"] },
  "text-reveal": { unit: ["등장 단위", "line", "character"] },
  "text-typing": { message: ["문구", "한 줄 알림", "두 줄 안내"] },
  "streaming-text": { pace: ["응답 속도", "차분하게", "빠르게"] },
  carousel: { pagination: ["이동 방식", "thumbnail", "banner", "card"] },
  button: {
    variant: [
      "버튼 스타일",
      "default",
      "secondary",
      "tertiary",
      "outline",
      "ghost",
      "destructive",
      "destructive-soft",
      "link",
    ],
    size: ["버튼 크기", "lg", "default", "sm"],
    loading: ["대기", false, true],
  },
  switch: {
    size: ["스위치 크기", "default", "sm", "lg"],
  },
  input: {
    variant: ["입력 스타일", "default", "secondary"],
    invalid: ["오류", false, true],
    readOnly: ["읽기 전용", false, true],
  },
  tabs: {
    variant: ["탭 스타일", "line", "default"],
    orientation: ["방향", "horizontal", "vertical"],
  },
  tooltip: {
    side: ["표시 위치", "top", "right", "bottom", "left"],
    delay: ["지연 시간", 0, 300, 700],
  },
  popover: {
    side: ["표시 위치", "bottom", "top", "left", "right"],
    align: ["정렬", "center", "start", "end"],
  },
  toast: {
    position: ["알림 위치", "bottom-center", "top-center"],
  },
  modal: {
    backdrop: ["배경", "opaque", "blur", "transparent"],
    width: ["너비", 360, 420, 512],
  },
  avatar: {
    size: ["아바타 크기", "lg", "default", "sm"],
    square: ["사각형", false, true],
  },
  card: {
    size: ["카드 크기", "sm", "default"],
  },
  slider: {
    step: ["변경 단위", 1, 2, 5, 10],
    disabled: ["비활성", false, true],
  },
  badge: {
    count: ["알림 개수", 8, 9, 10, 42, 100, 0],
  },
  "progress-circle": {
    percent: ["진행률", 60, 0, 25, 80, 100],
    weight: ["선 두께", 4, 2, 6],
  },
  "progress-bar": {
    start: ["시작 값", 60, 0, 20, 40, 80, 100],
  },
  "area-chart": {
    stacked: ["누적", false, true],
    dataset: ["데이터", "기본", "빈 데이터", "불러오는 중"],
  },
  "bar-chart": {
    stacked: ["누적", false, true],
    dataset: ["데이터", "기본", "빈 데이터", "불러오는 중"],
  },
  "toggle-button": {
    variant: ["버튼 스타일", "default", "outline"],
    size: ["버튼 크기", "default", "sm", "lg"],
  },
  "number-value": {
    currency: ["통화", "KRW", "USD", "EUR"],
  },
}

// Changes made inside the preview, separate from the settings controls.
const previewStates: Record<string, Fields> = {
  switch: { comments: ["", true, false], digest: ["", false, true] },
  tabs: { selected: ["", "overview", "activity", "people"] },
}

// Only substitute the whitelisted defaults in the destructured Example props.
// All values are chosen from the same options that drive the running preview.
export function exampleSource(source: string, slug: string, values: Values) {
  const fields = options[slug]
  if (!fields) return source
  const start = source.indexOf("function Example(")
  const end = source.indexOf("}", start)
  if (start === -1 || end === -1) return source
  let params = source.slice(start, end)
  for (const [name, [, initial, ...rest]] of Object.entries({
    ...fields,
    ...previewStates[slug],
  })) {
    const next = values[name] ?? initial
    if (![initial, ...rest].includes(next)) continue
    const from = JSON.stringify(initial)
    params = params.replace(
      name + " = " + from,
      name + " = " + JSON.stringify(next)
    )
  }
  return source.slice(0, start) + params + source.slice(end)
}
