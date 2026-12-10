import {
  formatEmploymentPeriod,
  getCalendarDuration,
  getEmploymentPeriodDetails,
} from "@/utils/employment-period"
import { describe, expect, it } from "vitest"

const exactDates = { start: "2020-03-02", end: "2026-08-21" }
const asOf = new Date("2026-12-10T03:00:00Z")

describe("getCalendarDuration", () => {
  it("counts elapsed days without rounding up an employment month", () => {
    expect(getCalendarDuration(exactDates.start, exactDates.end)).toEqual({
      years: 6,
      months: 5,
      days: 19,
    })
  })

  it("clamps an anniversary to the last day of the target month", () => {
    expect(getCalendarDuration("2024-01-31", "2024-02-29")).toEqual({
      years: 0,
      months: 1,
      days: 0,
    })
  })

  it.each([
    ["2026-02-30", "2026-03-02"],
    ["2026.08", "2026-09-01"],
    ["2026-09-01", "2026-08-30"],
  ])("rejects invalid or reversed dates: %s, %s", (start, end) => {
    expect(getCalendarDuration(start, end)).toBeUndefined()
  })
})

describe("employment-period labels", () => {
  it("derives display months and fixes completed tenure at the end date", () => {
    const period = { exactDates }
    const label = "2020.03 – 2026.08 · 6년 5개월"
    expect(getEmploymentPeriodDetails(period, asOf)).toEqual({
      start: "2020.03",
      end: "2026.08",
      duration: "6년 5개월",
    })
    expect(formatEmploymentPeriod(period, asOf)).toBe(label)
    expect(formatEmploymentPeriod(period, new Date("2037-01-01"))).toBe(label)
  })

  it("uses the supplied date for ongoing exact periods", () => {
    const period = { exactDates: { start: "2026-09-21" } }
    expect(formatEmploymentPeriod(period, asOf)).toBe(
      "2026.09 – Present · 2개월"
    )
    expect(formatEmploymentPeriod(period, new Date("2027-01-22"))).toBe(
      "2026.09 – Present · 4개월"
    )
  })

  it("retains legacy inclusive months and the year-only calculation", () => {
    expect(
      getEmploymentPeriodDetails({ start: "2020.03", end: "2026.08" }, asOf)
        .duration
    ).toBe("6y 6m")
    expect(
      getEmploymentPeriodDetails({ start: "2020", end: "2026" }, asOf).duration
    ).toBe("6y")
    expect(
      getEmploymentPeriodDetails({ start: "2026.11" }, new Date(2026, 11, 1))
        .duration
    ).toBe("2m")
  })
})
