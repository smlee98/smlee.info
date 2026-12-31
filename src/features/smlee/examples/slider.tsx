"use client"

import { useState } from "react"

import { Slider } from "@/features/smlee/components/slider"

export default function Example({ sample }: { sample: string }) {
  const [scale, setScale] = useState(100),
    [actual, setActual] = useState(100)
  const cell = sample === "cell-slider"
  return (
    <div className="smlee-slider-map">
      <strong>{cell ? "지도 표시 설정" : "강변 산책로"}</strong>
      <svg
        viewBox="0 0 360 152"
        aria-label="강을 따라 이어지는 산책로"
        role="img"
      >
        <g
          transform={
            "translate(180 76) scale(" + scale / 100 + ") translate(-180 -76)"
          }
        >
          <path
            d="M0 120Q50 46 142 80T360 20"
            stroke="var(--smlee-action-selected)"
            strokeWidth="36"
            fill="none"
          />
          <path
            d="M64 122Q92 72 144 105T286 68"
            stroke="var(--smlee-action-primary)"
            strokeWidth="4"
            fill="none"
            strokeDasharray="8 4"
          />
          <circle cx="64" cy="122" r="7" fill="var(--smlee-action-primary)" />
          <circle cx="286" cy="68" r="7" fill="var(--smlee-action-primary)" />
        </g>
      </svg>
      <Slider
        label="지도 확대율"
        value={scale}
        min={50}
        max={150}
        step={25}
        format={(n) => n + "%"}
        onChange={setScale}
        onCommit={setActual}
      />
      <small>현재 적용한 확대율 {actual}%</small>
    </div>
  )
}
