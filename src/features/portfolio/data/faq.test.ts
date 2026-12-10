import { describe, expect, it } from "vitest"

import { getFaqDocumentHref, PORTFOLIO_FAQ } from "./faq"

describe("portable FAQ links", () => {
  it("targets the public site for both blog links and the home-only project anchor", () => {
    expect(
      PORTFOLIO_FAQ.map(({ related }) => getFaqDocumentHref(related.href))
    ).toEqual([
      "https://smlee.info/blog/krdscn-ui-a11y-story",
      "https://smlee.info/#work-projects",
      "https://smlee.info/blog/krdscn-ui-why",
      "https://smlee.info/blog/krdscn-ui-proving",
    ])
  })
})
