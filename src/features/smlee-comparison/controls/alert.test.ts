import { createElement } from "react"
import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Alert, noticeIcons } from "./alert"

describe("Alert와 Toast의 공통 알림 유형", () => {
  it("안내, 성공, 주의, 위험에 해당하는 아이콘만 공개해요", () => {
    expect(noticeIcons).toEqual({
      info: Info,
      success: CircleCheck,
      warning: TriangleAlert,
      danger: CircleX,
    })
    expect(noticeIcons).not.toHaveProperty("error")
  })

  it.each([
    [undefined, "info", "status"],
    ["info", "info", "status"],
    ["success", "success", "status"],
    ["warning", "warning", "status"],
    ["danger", "danger", "alert"],
  ] as const)(
    "Alert %s의 색상과 접근성 역할을 확인해요",
    (variant, tone, role) => {
      const html = renderToStaticMarkup(createElement(Alert, { variant }))
      expect(html).toContain(`data-tone="${tone}"`)
      expect(html).toContain(`role="${role}"`)
    }
  )
})
