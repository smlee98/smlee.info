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
    radius: ["모서리", "default", "round", "square"],
    disabled: ["비활성", false, true],
  },
  switch: {
    size: ["스위치 크기", "default", "sm", "lg"],
    comments: ["새 댓글 알림", true, false],
    digest: ["이메일 요약", false, true],
    disabled: ["비활성", false, true],
  },
  input: {
    variant: ["입력 스타일", "default", "secondary"],
    invalid: ["오류", false, true],
    readOnly: ["읽기 전용", false, true],
    size: ["입력 크기", "default", "sm", "lg"],
    disabled: ["비활성", false, true],
    clearable: ["지우기 버튼", true, false],
  },
  tabs: {
    variant: ["탭 스타일", "line", "default"],
    orientation: ["방향", "horizontal", "vertical"],
    selected: ["선택한 탭", "overview", "activity", "people"],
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
    placement: ["표시 위치", "center", "top", "bottom"],
  },
  avatar: {
    size: ["아바타 크기", "lg", "default", "sm"],
    square: ["사각형", false, true],
    fallback: ["대체 이미지", false, true],
    status: ["접속 상태", "none", "online", "away"],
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
    variant: [
      "배지 스타일",
      "destructive",
      "default",
      "success",
      "warning",
      "info",
      "outline",
    ],
    size: ["배지 크기", "default", "sm", "lg"],
    placement: ["표시 위치", "top", "bottom"],
  },
  "progress-circle": {
    percent: ["진행률", 60, 0, 25, 80, 100],
    weight: ["선 두께", 4, 2, 6],
    size: ["지름", 56, 48, 72, 88],
    indeterminate: ["진행률 미정", false, true],
  },
  "progress-bar": {
    start: ["진행률", 60, 0, 20, 40, 80, 100],
    size: ["막대 두께", 8, 4, 12],
    indeterminate: ["진행률 미정", false, true],
  },
  "area-chart": {
    stacked: ["쌓기", false, true],
    dataset: ["데이터", "기본", "빈 데이터", "불러오는 중", "최근 3일"],
  },
  "bar-chart": {
    stacked: ["누적", false, true],
    dataset: ["데이터", "기본", "빈 데이터", "불러오는 중", "0과 누락"],
  },
  "line-chart": {
    dataset: ["데이터", "기본", "0과 누락"],
  },
  "toggle-button": {
    variant: ["버튼 스타일", "default", "outline"],
    size: ["버튼 크기", "default", "sm", "lg"],
    pressed: ["선택", false, true],
    disabled: ["비활성", false, true],
  },
  kpi: { baseline: ["지난달 방문", "지난달", "0회"] },
  table: {
    selection: ["행 선택", true, false],
    pageSize: ["한 번에 표시", 3, 2, 6],
    density: ["행 간격", "default", "compact", "relaxed"],
    pagination: ["페이지 이동", "auto", "manual"],
    metric: ["표시 값", "금액", "변경 수"],
  },
  accordion: {
    appearance: ["스타일", "box", "list"],
  },
  "radio-group": {
    delivery: ["배송 방법", "일반 배송", "빠른 배송"],
    disabled: ["비활성", false, true],
  },
  "text-area": {
    rows: ["줄 수", 2, 3, 4],
    maxLength: ["글자 수 제한", 120, 60, 240],
    disabled: ["비활성", false, true],
  },
  "input-otp": {
    length: ["코드 길이", 6, 4],
    disabled: ["비활성", false, true],
  },
  "avatar-group": {
    max: ["표시 인원", 3, 2, 4, 5],
  },
  "number-value": {
    currency: ["통화", "KRW", "USD", "EUR"],
  },
}

// Preserve compact card controls; the rest are available in detail.
const cardFields: Record<string, string[]> = {
  button: ["variant", "size", "loading"],
  switch: ["size"],
  input: ["variant", "invalid", "readOnly"],
  tabs: ["variant", "orientation"],
  modal: ["backdrop", "width"],
  avatar: ["size", "square"],
  badge: ["count"],
  "progress-circle": ["percent", "weight"],
  "progress-bar": ["start"],
  "toggle-button": ["variant", "size"],
  // Keep comparison datasets in the detail lab, not over the hero plot.
  "line-chart": [],
  table: [],
  accordion: [],
  "radio-group": [],
  "text-area": [],
  "input-otp": [],
  "avatar-group": [],
}

export function settingFields(slug: string, detail: boolean) {
  const fields = Object.hasOwn(options, slug) ? options[slug] : {}
  const visible = detail ? undefined : cardFields[slug]
  return Object.entries(fields).filter(
    ([key]) => !visible || visible.includes(key)
  )
}

// V1: one base36 digit per field, with trailing defaults omitted.
// Append fields/choices only, or bump the version if existing indices change.
export function encodeSettings(slug: string, values: Values) {
  const indices = settingFields(slug, true).map(([key, [, ...choices]]) =>
    Math.max(0, choices.indexOf(values[key])).toString(36)
  )
  while (indices.at(-1) === "0") indices.pop()
  return indices.length ? ["1", slug, ...indices].join(".") : ""
}

export function decodeSettings(slug: string, encoded: string): Values {
  const fields = settingFields(slug, true)
  const prefix = "1." + slug + "."
  if (
    !encoded.startsWith(prefix) ||
    encoded.length > prefix.length + fields.length * 2 - 1
  )
    return {}
  const indices = encoded.slice(prefix.length).split(".")
  const result: Values = {}
  for (const [i, index] of indices.entries()) {
    const [key, [, ...choices]] = fields[i]
    if (!/^[0-9a-z]$/.test(index)) return {}
    const value = choices[parseInt(index, 36)]
    if (value === undefined) return {}
    if (index !== "0") result[key] = value
  }
  return result
}

// Only substitute the whitelisted defaults in the destructured Example props.
// All values are chosen from the same options that drive the running preview.
export function exampleSource(source: string, slug: string, values: Values) {
  const fields = settingFields(slug, true)
  if (!fields.length) return source
  const start = source.indexOf("function Example(")
  const end = source.indexOf("}", start)
  if (start === -1 || end === -1) return source
  let params = source.slice(start, end)
  for (const [name, [, initial, ...rest]] of fields) {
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
