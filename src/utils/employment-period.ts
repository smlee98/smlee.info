type DateRange = { start: string; end?: string }

/** Legacy periods use YYYY.MM or YYYY; exactDates uses YYYY-MM-DD. */
export type EmploymentPeriod = DateRange | { exactDates: DateRange }

const MILLISECONDS_PER_DAY = 86_400_000

function parseCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined

  const date = new Date(`${value}T00:00:00Z`)
  if (!Number.isFinite(date.getTime())) return undefined
  // Date normalizes some invalid dates (e.g., February 30).
  return date.toISOString().slice(0, 10) === value ? date : undefined
}

/** Computes elapsed calendar years, months, and days without local time or DST. */
export function getCalendarDuration(start: string, end: string) {
  const from = parseCalendarDate(start)
  const to = parseCalendarDate(end)

  if (!from || !to || from > to) return undefined

  let totalMonths =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
    to.getUTCMonth() -
    from.getUTCMonth()

  let anniversary = addCalendarMonths(from, totalMonths)
  if (anniversary > to) {
    totalMonths -= 1
    anniversary = addCalendarMonths(from, totalMonths)
  }

  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days: (to.getTime() - anniversary.getTime()) / MILLISECONDS_PER_DAY,
  }
}

function addCalendarMonths(date: Date, months: number) {
  const result = new Date(date)
  // Clamp the day to the last day of the target month.
  result.setUTCMonth(date.getUTCMonth() + months + 1, 0)
  result.setUTCDate(Math.min(date.getUTCDate(), result.getUTCDate()))
  return result
}

function monthIndex(value: string, fallbackMonth: number) {
  const match = /^(\d{4})(?:\.(0[1-9]|1[0-2]))?$/.exec(value)
  if (!match) return NaN
  return (
    Number(match[1]) * 12 + (match[2] ? Number(match[2]) - 1 : fallbackMonth)
  )
}

function formatLegacyDuration({ start, end }: DateRange, asOf: Date) {
  if (start.length === 4 && end?.length === 4) {
    const years = (monthIndex(end, 0) - monthIndex(start, 0)) / 12
    return years > 0 ? `${years}y` : ""
  }

  const startMonth = monthIndex(start, 0)
  const endMonth = end
    ? monthIndex(end, 11)
    : asOf.getFullYear() * 12 + asOf.getMonth()
  // Keep the existing inclusive month count for month-only records.
  const totalMonths = endMonth - startMonth + 1
  if (!(totalMonths > 0)) return ""

  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  return [years && `${years}y`, months && `${months}m`]
    .filter(Boolean)
    .join(" ")
}

export function getEmploymentPeriodDetails(
  period: EmploymentPeriod,
  asOf: Date
): DateRange & { duration: string } {
  if (!("exactDates" in period)) {
    return { ...period, duration: formatLegacyDuration(period, asOf) }
  }

  const { start, end } = period.exactDates
  const elapsed = getCalendarDuration(
    start,
    end ?? asOf.toISOString().slice(0, 10)
  )
  const duration = elapsed
    ? [
        elapsed.years && `${elapsed.years}년`,
        elapsed.months && `${elapsed.months}개월`,
      ]
        .filter(Boolean)
        .join(" ") || `${elapsed.days}일`
    : ""

  return {
    start: start.slice(0, 7).replace("-", "."),
    end: end?.slice(0, 7).replace("-", "."),
    duration,
  }
}

export function formatEmploymentPeriod(period: EmploymentPeriod, asOf: Date) {
  const { start, end, duration } = getEmploymentPeriodDetails(period, asOf)
  return `${start} – ${end ?? "Present"}${duration ? ` · ${duration}` : ""}`
}
