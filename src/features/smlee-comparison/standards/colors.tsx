"use client"

import { useLayoutEffect, useRef, useState } from "react"

import styles from "./examples.module.css"

const roles = [
  ["paper", "배경"],
  ["ink", "본문"],
  ["muted", "보조 글자"],
  ["danger-text", "위험"],
  ["primary", "주요 동작"],
  ["on-primary", "버튼 글자"],
  ["soft", "선택 배경"],
  ["rail", "구분선"],
] as const

type Role = (typeof roles)[number][0]
type Palette = Record<Role, string>

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((index) => {
    const part = hex.slice(index, index + 2)
    const value = parseInt(part, 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function ratio(foreground: string, background: string) {
  const a = luminance(foreground)
  const b = luminance(background)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

export function Colors({
  contrast,
  dark,
}: {
  contrast: boolean
  dark: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [palette, setPalette] = useState<Palette>()
  useLayoutEffect(() => {
    if (!ref.current) return
    const css = getComputedStyle(ref.current)
    const colors = Object.fromEntries(
      roles.map(([role]) => {
        const hex = css
          .getPropertyValue("--" + role)
          .trim()
          .toUpperCase()
        return [
          role,
          hex.length === 4 ? hex.replace(/\w/g, (char) => char + char) : hex,
        ]
      })
    ) as Palette
    setPalette(colors)
  }, [contrast, dark])

  const action = palette && ratio(palette["on-primary"], palette.primary)
  const body = palette && ratio(palette.ink, palette.paper)
  return (
    <div ref={ref} className={styles.colors}>
      <dl className={styles.swatches}>
        {roles.map(([role, title]) => (
          <div key={role} data-color-role={role}>
            <dt>
              <span
                aria-hidden="true"
                style={{ backgroundColor: "var(--" + role + ")" }}
              />
              {title}
            </dt>
            <dd>{palette?.[role]}</dd>
          </div>
        ))}
      </dl>
      <dl className={styles.pairs}>
        <div>
          <dt>
            <span aria-hidden="true">본문</span>본문과 배경
          </dt>
          <dd>{body && body.toFixed(2) + ":1"}</dd>
        </div>
        <div>
          <dt>
            <span aria-hidden="true">저장</span>버튼 글자와 배경
          </dt>
          <dd>{action && action.toFixed(2) + ":1"}</dd>
        </div>
      </dl>
      <p>
        {action === undefined
          ? "일반 글자의 대비 기준은 4.5:1이에요."
          : action < 4.5
            ? "기본형의 흰 글자는 일반 글자 대비 기준인 4.5:1보다 낮아요."
            : "두 조합 모두 일반 글자 대비 기준인 4.5:1을 충족해요."}
      </p>
    </div>
  )
}
