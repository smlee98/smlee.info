import { describe, expect, it, vi } from "vitest"

import { getCareerTimelineData } from "./career-timeline"
import { WORK_PROJECTS } from "./projects"

vi.mock(import("./projects"), async (importOriginal) => {
  const data = await importOriginal()
  return {
    ...data,
    WORK_PROJECTS: data.WORK_PROJECTS.map((project) => ({ ...project })),
  }
})

const asOf = new Date("2026-12-10T03:00:00Z")

describe("career timeline data", () => {
  it("preserves exact employment dates without extending a completed career to today", () => {
    const employment = getCareerTimelineData(asOf)?.employment

    expect(employment).toMatchObject({
      id: "gridone",
      start: new Date("2020-03-02T00:00:00Z"),
      end: new Date("2026-08-21T00:00:00Z"),
      periodLabel: "2020.03–2026.08",
      duration: "6년 5개월",
    })
    expect(
      getCareerTimelineData(new Date("2030-01-01T00:00:00Z"))?.employment
    ).toEqual(employment)
  })

  it("groups all fourteen projects by route in chronological order", () => {
    const routes = getCareerTimelineData(asOf)?.routes

    expect(routes?.map(({ id }) => id)).toEqual([
      "rpa",
      "publishing",
      "web",
      "ai",
      "personal",
    ])
    expect(routes?.map(({ spans }) => spans.map(({ id }) => id))).toEqual([
      ["kibo-rpa", "ked-rpa"],
      ["n-bank-rpa", "k-life-rpa-portal"],
      ["gridone-ocr-viewer", "gridone-homepage"],
      [
        "national-assembly-ai-pilot",
        "gridone-automation-portal",
        "w-corp-genai-rag",
        "d-corp-custom-genai",
        "g-corp-genai-platform",
      ],
      ["krdscn-ui", "smlee-info", "daymark"],
    ])
  })

  it("uses the public organization names and source project titles", () => {
    const routes = getCareerTimelineData(asOf)?.routes ?? []
    const spans = routes.flatMap(({ spans }) => spans)

    for (const [id, name] of [
      ["kibo-rpa", "기술보증기금"],
      ["ked-rpa", "한국기업데이터"],
      ["n-bank-rpa", "농협은행"],
      ["k-life-rpa-portal", "교보생명"],
      ["w-corp-genai-rag", "한국수자원공사"],
      ["d-corp-custom-genai", "한국지역난방공사"],
      ["g-corp-genai-platform", "한국가스기술공사"],
    ]) {
      const title = WORK_PROJECTS.find((project) => project.id === id)?.title
      expect(title).toMatch(new RegExp(`^${name} `))
      expect(spans.find((span) => span.id === id)).toMatchObject({
        label: title,
        markerLabel: name,
      })
    }
  })

  it("keeps the supplied early RPA periods before the web-publishing route", () => {
    const routes = getCareerTimelineData(asOf)?.routes ?? []
    const rpa = routes.find(({ id }) => id === "rpa")
    const publishing = routes.find(({ id }) => id === "publishing")
    if (!rpa || !publishing) throw new Error("Missing RPA or publishing route")
    const [kibo, ked] = rpa.spans
    const [nh] = publishing.spans
    expect(kibo).toMatchObject({
      id: "kibo-rpa",
      periodLabel: "2020.05–2020.11",
    })
    expect(ked).toMatchObject({
      id: "ked-rpa",
      periodLabel: "2021.01–2021.07",
    })
    expect(+kibo.end!).toBeLessThan(+ked.start)
    expect(+ked.end!).toBeLessThan(+nh.start)
  })

  it("plots month-only records using UTC boundaries without changing their visible precision", () => {
    const ai = getCareerTimelineData(asOf)?.routes.find(({ id }) => id === "ai")

    expect(ai?.spans.find(({ id }) => id === "w-corp-genai-rag")).toMatchObject(
      {
        start: new Date("2024-07-01T00:00:00Z"),
        end: new Date("2025-02-28T00:00:00Z"),
        periodLabel: "2024.07–2025.02",
      }
    )
  })

  it.each([
    ["gridone-ocr-viewer", "2023.01–2023.03"],
    ["national-assembly-ai-pilot", "2023.03"],
    ["gridone-automation-portal", "2023.05–2024.03"],
  ])("plots the supplied participation period for %s", (id, periodLabel) => {
    const spans = getCareerTimelineData(asOf)?.routes.flatMap(
      ({ spans }) => spans
    )
    expect(spans?.find((span) => span.id === id)?.periodLabel).toBe(periodLabel)
  })

  it("clips only the plotting bound in the last employment month", () => {
    const timeline = getCareerTimelineData(asOf)
    const spans = timeline?.routes.flatMap(({ spans }) => spans) ?? []

    for (const [id, periodLabel] of [
      ["gridone-homepage", "2024.03–2026.08"],
      ["g-corp-genai-platform", "2026.06–2026.08"],
    ]) {
      expect(spans.find((span) => span.id === id)).toMatchObject({
        end: new Date("2026-08-21T00:00:00Z"),
        periodLabel,
      })
      expect(
        WORK_PROJECTS.find((project) => project.id === id)?.period.end
      ).toBe("2026.08")
    }
  })

  it("keeps only the open personal-project periods open", () => {
    const routes = getCareerTimelineData(asOf)?.routes ?? []
    const open = routes
      .flatMap(({ spans }) => spans)
      .filter(({ end }) => end === undefined)

    expect(open.map(({ id, periodLabel }) => [id, periodLabel])).toEqual([
      ["krdscn-ui", "2026.05–현재"],
      ["smlee-info", "2026.07–현재"],
      ["daymark", "2026.08–현재"],
    ])
  })

  it.each(["2025.13", "2024.06"])(
    "skips an invalid or reversed project end date (%s) rather than treating it as ongoing",
    (end) => {
      const project = WORK_PROJECTS.find(({ id }) => id === "w-corp-genai-rag")
      if (!project) throw new Error("Missing 한국수자원공사 project fixture")

      const original = project.period
      try {
        project.period = { ...original, end }
        const ai = getCareerTimelineData(asOf)?.routes.find(
          ({ id }) => id === "ai"
        )
        expect(ai?.spans.map(({ id }) => id)).toEqual([
          "national-assembly-ai-pilot",
          "gridone-automation-portal",
          "d-corp-custom-genai",
          "g-corp-genai-platform",
        ])
      } finally {
        project.period = original
      }
    }
  )

  it("omits a route if all its source records are missing", () => {
    const webProjects = WORK_PROJECTS.filter(({ id }) =>
      ["gridone-homepage", "gridone-ocr-viewer"].includes(id)
    )
    expect(webProjects).toHaveLength(2)

    const originals = webProjects.map(({ id }) => id)
    try {
      webProjects.forEach((project, index) => {
        project.id = `not-in-route-map-${index}`
      })
      const routes = getCareerTimelineData(asOf)?.routes
      expect(routes?.map(({ id }) => id)).toEqual([
        "rpa",
        "publishing",
        "ai",
        "personal",
      ])
    } finally {
      webProjects.forEach((project, index) => {
        project.id = originals[index]
      })
    }
  })

  it("rejects an invalid as-of date", () => {
    expect(getCareerTimelineData(new Date(NaN))).toBeNull()
  })
})
