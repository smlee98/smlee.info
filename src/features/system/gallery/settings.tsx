import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import { DemoSelect } from "@/components/demo-select"

import { settingFields, type Values } from "./options"

const labels: Record<string, string> = {
  auto: "자동",
  manual: "직접",
  round: "둥글게",
  square: "각지게",
  none: "없음",
  online: "온라인",
  away: "자리 비움",
  success: "성공",
  warning: "주의",
  info: "정보",
  compact: "좁게",
  relaxed: "넓게",
  box: "상자",
  list: "목록",
  overview: "홈",
  activity: "최근 본 프로젝트",
  people: "설정",
  "top-center": "상단",
  "bottom-center": "하단",
  ring: "원 그리기",
  pop: "튀어 오르기",
  forward: "왼쪽",
  reverse: "오른쪽",
  cross: "교차",
  character: "글자",
  thumbnail: "미리보기",
  banner: "배너",
  card: "카드",
  sm: "작게",
  default: "기본",
  lg: "크게",
  secondary: "보조",
  tertiary: "은은하게",
  outline: "테두리",
  ghost: "투명",
  destructive: "위험",
  "destructive-soft": "위험 · 연하게",
  link: "링크",
  horizontal: "가로",
  vertical: "세로",
  line: "밑줄",
  top: "위",
  bottom: "아래",
  left: "왼쪽",
  right: "오른쪽",
  center: "가운데",
  start: "시작",
  end: "끝",
  blur: "흐림",
  opaque: "어둡게",
  transparent: "투명",
}
const units: Record<string, string> = {
  delay: "ms",
  percent: "%",
  start: "%",
  width: "px",
  weight: "px",
  size: "px",
  pageSize: "행",
  length: "자리",
  maxLength: "자",
}

export function Settings({
  slug,
  values,
  change,
  detail,
}: {
  slug: string
  values: Values
  change: (next: Values) => void
  detail: boolean
}) {
  const fields = settingFields(slug, detail)
  if (!fields.length) return null
  return (
    <div
      role="group"
      aria-label="예제 설정"
      data-slot="demo-controls"
      className={cn(
        "flex flex-wrap items-center justify-center gap-2 text-xs",
        detail ? "mt-6 gap-x-4" : ""
      )}
    >
      {fields.map(([key, [label, ...choices]]) => {
        const current = values[key] ?? choices[0]
        const update = (value: typeof current) =>
          change({
            ...values,
            [key]: value,
            ...(key === "percent" || key === "start"
              ? { indeterminate: false }
              : {}),
          })
        if (typeof current === "boolean")
          return (
            <label key={key} className="flex h-8 items-center gap-1.5">
              <Checkbox
                checked={current}
                onCheckedChange={(next) => update(next === true)}
              />
              {label}
            </label>
          )
        const unit = typeof current === "number" ? (units[key] ?? "") : ""
        return (
          <div key={key} className="flex min-w-0 items-center gap-1.5">
            {detail && <span className="text-muted-foreground">{label}</span>}
            <DemoSelect
              label={label}
              prefix={
                !detail && slug === "toggle-button"
                  ? key === "size"
                    ? "크기"
                    : "모양"
                  : undefined
              }
              value={current}
              onChange={update}
              className="max-w-32"
              choices={choices.map((v) => [
                v,
                (slug === "text-reveal" && v === "line"
                  ? "줄"
                  : slug === "toggle-button" &&
                      key === "size" &&
                      v === "default"
                    ? "보통"
                    : (labels[String(v)] ?? String(v))) + unit,
              ])}
            />
          </div>
        )
      })}
    </div>
  )
}
