"use client"

import { useEffect, useRef, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { ColorPicker } from "@/features/smlee/components/color-picker"
import { Segment } from "@/features/smlee/components/segment"

import type { AppearanceFlowProps } from "./props"

import "./style.css"

export function AppearanceFlow({
  theme,
  accent,
  palette,
  onApply,
  onReset,
}: AppearanceFlowProps) {
  const [mode, setMode] = useState<string>(theme)
  const [color, setColor] = useState(accent)
  const [saved, setSaved] = useState(false)
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const q = matchMedia("(prefers-color-scheme: dark)")
    const update = () => setDark(q.matches)
    update()
    q.addEventListener("change", update)
    return () => q.removeEventListener("change", update)
  }, [])
  const preview = useRef<HTMLElement>(null)
  const [background, setBackground] = useState("")
  useEffect(() => {
    if (preview.current)
      setBackground(
        getComputedStyle(preview.current)
          .getPropertyValue("--smlee-surface-base")
          .trim()
      )
  }, [mode, dark])
  function lightness(hex: string) {
    const parts = hex.slice(1).match(/../g) ?? []
    return parts.reduce((sum, n, i) => {
      const x = parseInt(n, 16) / 255
      return (
        sum +
        (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4) *
          [0.2126, 0.7152, 0.0722][i]
      )
    }, 0)
  }
  const [low, high] = [lightness(color), lightness(background)].sort(
    (a, b) => a - b
  )
  const ratio = (high + 0.05) / (low + 0.05)
  const valid = /^#[a-f0-9]{6}$/i.test(color) && !!background && ratio >= 4.5
  return (
    <section className="smlee-block-appearance">
      <div className="smlee-stack">
        <h2>화면 설정</h2>
        <Segment
          label="화면 모드"
          options={[
            { id: "light", label: "밝게" },
            { id: "dark", label: "어둡게" },
            { id: "system", label: "기기 설정" },
          ]}
          value={mode}
          onChange={(v) => {
            setMode(v)
            setSaved(false)
          }}
        />
        <ColorPicker
          label="강조색"
          value={color}
          swatches={palette}
          onChange={(v) => {
            setColor(v)
            setSaved(false)
          }}
        />
        <p role="status" className={valid ? "smlee-muted" : "smlee-error"}>
          {valid
            ? "글자 대비 " + ratio.toFixed(2) + " 대 1"
            : "밝기를 조정해 대비를 4.5 대 1 이상으로 맞춰 주세요."}
        </p>
        <div className="smlee-row">
          <ActionButton
            variant="secondary"
            onClick={() => {
              setColor(accent)
              setMode(theme)
              setSaved(false)
              onReset()
            }}
          >
            초기화
          </ActionButton>
          <ActionButton
            disabled={!valid || saved}
            onClick={() => {
              onApply(mode, color)
              setSaved(true)
            }}
          >
            {saved ? "적용됨" : "설정 적용"}
          </ActionButton>
        </div>
      </div>
      <article
        className="smlee-block-appearance-preview"
        ref={preview}
        data-smlee=""
        data-mode={
          mode === "dark" || (mode === "system" && dark) ? "dark" : "light"
        }
      >
        <h3>미리보기</h3>
        <h2>동쪽 바닷길</h2>
        <p>해가 뜨기 전, 작은 항구에서 출발해요.</p>
        <strong style={{ color }}>여행 기록 읽기</strong>
        <span
          style={{ backgroundColor: color, color: "var(--smlee-surface-base)" }}
        >
          가고 싶은 곳에 추가
        </span>
      </article>
    </section>
  )
}
