import { onRouterTransitionStart } from "@/instrumentation-client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  consumeGalleryRequest,
  rememberGalleryRequest,
  requestFor,
  subscribeToGalleryRequest,
} from "./gallery-request"

const current = "https://studio.test/components/blocks/execution?group=ai"
const page = "/components/view/button"

describe("gallery navigation intent", () => {
  beforeEach(() => {
    vi.stubGlobal("location", new URL(current))
  })
  afterEach(() => {
    rememberGalleryRequest(null)
    vi.unstubAllGlobals()
  })

  it("preserves an explicitly empty search rather than borrowing cached filters", () => {
    expect(requestFor(page)).toBeNull()
    onRouterTransitionStart(page, "push")
    expect(requestFor(page)?.search).toBe("")
    expect(requestFor("/components/view/switch")).toBeNull()
  })

  it("keeps the complete new URL, including non-filter parameters, for one transition", () => {
    const href = page + "?q=button&motion=reduce&settings=compact#example"
    const notify = vi.fn()
    const unsubscribe = subscribeToGalleryRequest(notify)
    onRouterTransitionStart(href, "replace")
    expect(requestFor(page)?.href).toBe("https://studio.test" + href)
    expect(notify).toHaveBeenCalledOnce()
    unsubscribe()
    rememberGalleryRequest(null)
    expect(requestFor(page)).toBeNull()
    expect(notify).toHaveBeenCalledOnce()
  })

  it("distinguishes a newer navigation from consuming an earlier one", () => {
    const notify = vi.fn()
    const unsubscribe = subscribeToGalleryRequest(notify)
    try {
      onRouterTransitionStart("/blog", "push")
      expect(notify).toHaveBeenLastCalledWith(true)
      onRouterTransitionStart(page, "push")
      const early = requestFor(page)!
      onRouterTransitionStart(page + "?q=button", "push")
      const latest = requestFor(page)!
      consumeGalleryRequest(early)
      expect(requestFor(page)).toBe(latest)
      consumeGalleryRequest(latest)
      expect(requestFor(page)).toBeNull()
      expect(notify.mock.calls).toEqual([[true], [true], [true], [false]])
    } finally {
      unsubscribe()
    }
  })

  it("supersedes an interrupted request, including when going back", () => {
    onRouterTransitionStart(page + "?accent=123456", "push")
    onRouterTransitionStart("/components/blocks?q=검색", "push")
    expect(requestFor(page)).toBeNull()
    expect(requestFor("/components/blocks")?.searchParams.get("q")).toBe("검색")
    onRouterTransitionStart(page, "traverse")
    expect(requestFor("/components/blocks")).toBeNull()
    expect(requestFor(page)).toBeNull()
  })

  it.each([
    "/components/blocks/execution?q=new",
    "/components-old",
    "/blog",
    "https://other.test/components",
  ])("does not intercept same-page or unrelated visits to %s", (href) => {
    onRouterTransitionStart(page, "push")
    onRouterTransitionStart(href, "replace")
    expect(requestFor(page)).toBeNull()
    expect(requestFor(new URL(href, current).pathname)).toBeNull()
  })
})
