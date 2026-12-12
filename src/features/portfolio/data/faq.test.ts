import { describe, expect, it } from "vitest"

import { getFaqDocumentHref, PORTFOLIO_FAQ } from "./faq"

describe("portable FAQ links", () => {
  it("targets the public site from the portfolio, blog, and home project links", () => {
    expect(
      PORTFOLIO_FAQ.map(({ related }) => getFaqDocumentHref(related.href))
    ).toEqual([
      "https://smlee.info/portfolio",
      "https://smlee.info/blog/krdscn-ui-a11y-story",
      "https://smlee.info/#work-projects",
      "https://smlee.info/blog/krdscn-ui-why",
      "https://smlee.info/blog/krdscn-ui-proving",
    ])
  })
})
