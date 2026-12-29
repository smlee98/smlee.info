import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { Button } from "@/components/sml/button"
import { Segment, SegmentItem } from "@/components/sml/segment"
import { Slider } from "@/components/sml/slider"

it("preserves the supplied group and its items in a slotted segment", () => {
  const html = renderToStaticMarkup(
    createElement(
      Segment,
      { type: "single", asChild: true, value: "week" },
      createElement(
        "section",
        { id: "period" },
        createElement(SegmentItem, { value: "week" }, "주별")
      )
    )
  )
  expect(html).toContain("<section")
  expect(html).toContain('id="period"')
  expect(html).toContain("data-sml-indicator")
  expect(html).toContain("주별")
  expect(html).toContain('aria-checked="true"')
})

it("renders both named thumbs in a supplied slider host", () => {
  const html = renderToStaticMarkup(
    createElement(
      Slider,
      { asChild: true, defaultValue: [20, 68], labels: ["최소", "최대"] },
      createElement("section", { id: "brightness" })
    )
  )
  expect(html).toContain("<section")
  expect(html).toContain('id="brightness"')
  expect(html.match(/data-sml-grip/g)).toHaveLength(2)
  expect(html).toContain('aria-label="최소"')
  expect(html).toContain('aria-label="최대"')
})

it("blocks navigation and keeps the label when a slotted button is busy", () => {
  const html = renderToStaticMarkup(
    createElement(
      Button,
      { asChild: true, loading: true },
      createElement("a", { href: "/save" }, "저장")
    )
  )
  expect(html).not.toContain("href=")
  expect(html).toContain('aria-busy="true"')
  expect(html).toContain("저장")
})
