import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { catalog, componentGroups } from "@/config/component-menu"

import { CopyButton } from "./copy-button"
import { PasswordField } from "./password-field"
import { Spinner } from "./spinner"

describe("복사, 비밀번호, 대기 표시", () => {
  it.each([
    ["기본 조작", "copy-button"],
    ["입력", "password-field"],
    ["피드백", "spinner"],
  ] as const)("메뉴 %s에 %s를 추가해요", (group, id) => {
    expect(componentGroups.find((g) => g.title === group)?.ids).toContain(id)
    expect(catalog[id].href).toBe("/components/view/" + id)
  })
  it("기존 비밀번호는 가려 두고 오류와 설명을 함께 연결해요", () => {
    const html = renderToStaticMarkup(
      createElement(PasswordField, {
        id: "login",
        "aria-label": "비밀번호",
        "aria-describedby": "tip",
        error: "다시 입력해 주세요.",
      })
    )
    expect(html).toContain('type="password"')
    expect(html).toMatch(/autocomplete="current-password"/i)
    expect(html).toContain('aria-label="비밀번호 보기"')
    expect(html).toContain('aria-controls="login"')
    expect(html).toMatch(/aria-describedby="tip [^"]+"/)
  })
  it("빈 내용은 복사할 수 없고 버튼에 복사할 대상이 드러나요", () => {
    const html = renderToStaticMarkup(
      createElement(CopyButton, { label: "주소 복사", text: "" })
    )
    expect(html).toContain('aria-label="주소 복사"')
    expect(html).toContain('disabled=""')
  })
  it("회전 표시와 세 점에 서로 다른 작업 이름과 지연 시간을 적용해요", () => {
    const ring = renderToStaticMarkup(createElement(Spinner))
    const dots = renderToStaticMarkup(
      createElement(Spinner, {
        size: "sm",
        variant: "dots",
        "aria-label": "검색 중",
        delay: 160,
      })
    )
    expect(ring).toContain('role="status"')
    expect(ring).toContain('aria-label="불러오는 중"')
    expect(ring).toContain('data-variant="ring"')
    expect(dots).toContain('aria-label="검색 중"')
    expect(dots).toContain("animation-delay:160ms")
    expect(dots.match(/<circle/g)).toHaveLength(3)
  })
})
