// Adapted from src/components/ui/date-time-value.ts
// Keep civil dates and clock times independent of the user's timezone.
function timeInMs(value: string) {
  const parts = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(value)
  if (!parts) return NaN
  const [, h, m, s = "00", fraction = ""] = parts
  if (+h > 23 || +m > 59 || +s > 59) return NaN
  return (+h * 3600 + +m * 60 + +s) * 1000 + +fraction.padEnd(3, "0")
}

function dateInMs(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return NaN
  const date = new Date(value + "T00:00:00.000Z")
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value
    ? +date
    : NaN
}

export function temporalError(
  kind: "date" | "time",
  value: string,
  bounds: {
    min?: string | number
    max?: string | number
    step?: string | number
    stepBase?: string | number
  } = {}
) {
  if (!value) return ""
  const parse = kind === "date" ? dateInMs : timeInMs
  const current = parse(value)
  if (!Number.isFinite(current)) {
    if (kind === "time") return "시간을 HH:MM 형식으로 입력해 주세요."
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [year, month] = value.split("-").map(Number)
      if (!year) return "연도는 0001년부터 입력할 수 있어요."
      if (month < 1 || month > 12) return "월은 01부터 12까지 입력해 주세요."
      const last = new Date(value.slice(0, 7) + "-01T00:00:00Z")
      last.setUTCMonth(month, 0)
      return (
        year +
        "년 " +
        month +
        "월은 1일부터 " +
        last.getUTCDate() +
        "일까지예요. 일을 다시 확인해 주세요."
      )
    }
    return "실제 날짜를 YYYY-MM-DD 형식으로 입력해 주세요."
  }
  const min = parse(String(bounds.min ?? ""))
  const max = parse(String(bounds.max ?? ""))
  const presentMin = Number.isFinite(min)
  const presentMax = Number.isFinite(max)
  if (kind === "time" && presentMin && presentMax && max < min) {
    if (current < min && current > max)
      return "선택할 수 있는 시간 범위를 확인해 주세요."
  } else if ((presentMin && current < min) || (presentMax && current > max)) {
    return "선택할 수 있는 범위를 확인해 주세요."
  }
  if (bounds.step !== "any") {
    const valueBase = parse(String(bounds.stepBase ?? ""))
    const base = presentMin ? min : Number.isFinite(valueBase) ? valueBase : 0
    const scale = kind === "date" ? 86400000 : 1000
    const n = Number(bounds.step)
    const step = n > 0 && Number.isFinite(n) ? n : kind === "date" ? 1 : 60
    const delta = (current - base) / (step * scale)
    if (Math.abs(delta - Math.round(delta)) > 1e-7)
      return "선택할 수 있는 간격을 확인해 주세요."
  }
  return ""
}
