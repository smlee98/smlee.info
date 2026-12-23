import { describe, expect, it } from "vitest"

import { temporalError } from "@/components/ui/date-time-value"

describe("civil date and time fields", () => {
  it("uses strict Gregorian dates rather than rolling invalid fields forward", () => {
    expect(temporalError("date", "2028-02-29")).toBe("")
    for (const day of [
      "2027-02-29",
      "0000-01-01",
      "2026-04-31",
      "2026-02-3",
      "2026-10-01T00:00:00",
    ]) {
      expect(temporalError("date", day)).not.toBe("")
    }
  })
  it("enforces date bounds and step independently of timezone", () => {
    const bounds = { min: "2028-02-28", max: "2028-03-02", step: 2 }
    expect(temporalError("date", "2028-02-27", bounds)).not.toBe("")
    expect(temporalError("date", "2028-02-29", bounds)).not.toBe("")
    expect(temporalError("date", "2028-03-01", bounds)).toBe("")
  })
  it("checks time ranges that cross midnight and honors second granularity", () => {
    const overnight = { min: "22:00", max: "06:00", step: 30 }
    expect(temporalError("time", "22:00:30", overnight)).toBe("")
    expect(temporalError("time", "05:59:30", overnight)).toBe("")
    expect(temporalError("time", "05:59:20", overnight)).not.toBe("")
    expect(temporalError("time", "12:00", overnight)).not.toBe("")
    expect(temporalError("time", "24:00")).not.toBe("")
    expect(temporalError("time", "")).toBe("")
  })
})
