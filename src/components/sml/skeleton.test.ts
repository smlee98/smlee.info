import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { SidebarMenuSkeleton as MenuSkeleton } from "@/components/ui/sidebar"
import { SidebarMenuSkeleton as BaseSkeleton } from "@/components/base/ui/sidebar"
import { Skeleton } from "@/components/sml/skeleton"

describe("skeleton consumers", () => {
  it("keeps the custom shine decorative and local to SML", () => {
    const html = renderToStaticMarkup(
      createElement(Skeleton, { className: "size-10" })
    )
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain("data-sml-skeleton")
    expect(html).toContain("size-10")
  })

  it.each([BaseSkeleton, MenuSkeleton])(
    "keeps both sidebar placeholders inert",
    (Component) => {
      const html = renderToStaticMarkup(
        createElement(Component, { showIcon: true })
      )
      expect(html.match(/data-slot="skeleton"/g)).toHaveLength(2)
      expect(html).toContain("size-4")
      expect(html).toContain("--skeleton-width")
      expect(html).not.toMatch(/tabindex|data-sml-skeleton|<button/i)
    }
  )
})
