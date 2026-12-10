import { describe, expect, it } from "vitest"

import { GET } from "./route"

describe("OG image", () => {
  it("renders a PNG with a mixed Korean and English title", async () => {
    const url = new URL("http://localhost/og/simple")
    url.searchParams.set("title", "이승민 — Frontend Engineer")
    url.searchParams.set("description", "디자인 시스템부터 접근성까지")

    const response = await GET(new Request(url))
    const png = Buffer.from(await response.arrayBuffer())

    expect(response.headers.get("content-type")).toBe("image/png")
    expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a")
    expect(png.readUInt32BE(16)).toBe(1200)
    expect(png.readUInt32BE(20)).toBe(630)
  })
})
