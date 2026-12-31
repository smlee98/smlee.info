"use client"

import { useState } from "react"

import { ColorPicker } from "@/features/smlee/components/color-picker"

export default function Example({ sample }: { sample: string }) {
  const [color, setColor] = useState("#1557C8"),
    [second, setSecond] = useState("#187E65")
  const swatches = ["#1557C8", "#187E65", "#AE4B35", "#83499C"]
  const labels: Record<string, string> = {
    "color-area": "채도와 밝기",
    "color-field": "색상 코드",
    "color-slider": "색상과 투명도",
    "color-swatch": "산책로 색상",
    "color-swatch-picker": "산책로 색상",
    "cell-color-picker": "강변 길",
  }
  return (
    <div className="smlee-color-picker-routes">
      <strong>산책로 지도</strong>
      <svg viewBox="0 0 340 135" role="img" aria-label="강변 길과 숲길">
        <path
          d="M14 112Q60 12 166 77T326 47"
          stroke={color}
          strokeWidth="9"
          fill="none"
        />
        <path
          d="M22 30Q100 70 142 20T318 107"
          stroke={second}
          strokeWidth="6"
          fill="none"
          strokeDasharray="8 5"
        />
      </svg>
      {sample === "color-swatch" ? (
        <div className="smlee-row">
          <i
            style={{
              background: color,
              width: 36,
              height: 36,
              borderRadius: 8,
            }}
          />
          강변 길 {color}
        </div>
      ) : (
        <ColorPicker
          value={color}
          label={labels[sample] ?? "강변 길"}
          onChange={setColor}
          swatches={sample === "color-swatch-picker" ? swatches : undefined}
          alpha
        />
      )}
      {sample === "cell-color-picker" && (
        <ColorPicker label="숲길" value={second} onChange={setSecond} />
      )}
    </div>
  )
}
