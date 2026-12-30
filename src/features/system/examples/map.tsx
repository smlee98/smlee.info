"use client"

import { useState } from "react"

import { PointMap } from "@/components/ui/display"
import { Button } from "@/components/sml/button"

const points = [
  {
    id: "forest",
    label: "서울숲",
    x: 0.29,
    y: 0.4,
    description: "숲길과 정원을 둘러볼 수 있어요.",
  },
  {
    id: "garden",
    label: "정원",
    x: 0.317,
    y: 0.45,
    description: "서울숲 안에서 계절 꽃을 볼 수 있어요.",
  },
  {
    id: "river",
    label: "한강공원",
    x: 0.67,
    y: 0.56,
    description: "강변을 따라 걷기 좋아요.",
  },
]
const sketch = (
  <svg
    aria-hidden
    className="absolute inset-0 size-full"
    viewBox="0 0 260 120"
    preserveAspectRatio="none"
  >
    <rect
      width="260"
      height="120"
      className="fill-slate-200 dark:fill-zinc-800"
    />
    <g fill="none" className="stroke-white/90 dark:stroke-zinc-700">
      <g transform="rotate(-17 150 50)">
        {Array.from({ length: 23 }, (_, i) => (
          <path key={i} d={"M" + i * 13 + " -55v220"} />
        ))}
        {Array.from({ length: 20 }, (_, i) => (
          <path key={i} d={"M-25 " + (i * 9 - 30) + "h340"} />
        ))}
      </g>
      <path
        d="M-15 38L53 17Q58 16 65 16L112 18Q134 19 155 12L236 -13M4 -8L46 120M136 -9L156 41Q159 47 169 49L270 58M185 -12L221 110"
        strokeWidth="3.2"
      />
      <path
        d="M-10 79L89 48L161 41L275 6M250 65L227 -8M133 134L96 15"
        strokeWidth="2"
      />
    </g>
    <path
      className="fill-emerald-200 dark:fill-emerald-900"
      d="M34 40L65 23L94 25L104 51L81 63L44 62ZM112 62Q161 79 193 51L200 68L175 87L107 71Z"
    />
    <path
      className="stroke-emerald-100 dark:stroke-emerald-800"
      fill="none"
      strokeWidth="1.5"
      d="M36 43L62 36L78 56L98 49M51 62L64 42L84 32L97 34"
    />
    <path
      className="stroke-sky-300/80 dark:stroke-sky-900"
      strokeWidth="20"
      fill="none"
      d="M-12 84Q42 61 105 78T210 72L275 53"
    />
    <path
      d="M25 123L81 97L169 108L260 80M119 123L100 60M199 119L181 60"
      fill="none"
      strokeWidth="3"
      className="stroke-white dark:stroke-zinc-600"
    />
  </svg>
)
export default function Example() {
  const [value, setValue] = useState("forest")
  const [preview, setPreview] = useState<string>()
  const highlighted = preview ?? value
  const [mode, setMode] = useState<"walk" | "bike">("walk")
  const location = points.findIndex((item) => item.id === highlighted)
  const place = points[location]
  const minutes = (mode === "walk" ? [8, 12, 26] : [3, 5, 10])[location]
  const lengths = [0.6, 0.9, 1.95]
  const routes = [
    "M34 88 L44 60 L75 48",
    "M34 88 L44 60 L75 48 L82 54",
    "M34 88 L44 60 L75 48 L85 56 L105 51 L121 57 L132 65 L159 71 L174 67",
  ]
  return (
    <div className="grid w-full max-w-xl gap-4 [&_[data-slot=map-view]]:aspect-[2/1] [&_[data-slot=map-view]]:h-auto [&_[role=status]]:text-sm [&_ul_button]:min-h-11">
      <div className="flex flex-wrap justify-between gap-3">
        <div className="grid gap-1">
          <span className="text-sm text-muted-foreground">
            입구에서 {place.label}까지
          </span>
          <div className="flex items-baseline gap-2 tabular-nums">
            <strong className="text-3xl font-semibold">
              {minutes}
              <span className="text-base">분</span>
            </strong>
            <span className="text-sm text-muted-foreground">
              {lengths[location]}km
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant={mode === "walk" ? "secondary" : "ghost"}
            aria-pressed={mode === "walk"}
            onClick={() => setMode("walk")}
          >
            도보
          </Button>
          <Button
            variant={mode === "bike" ? "secondary" : "ghost"}
            aria-pressed={mode === "bike"}
            onClick={() => setMode("bike")}
          >
            자전거
          </Button>
        </div>
      </div>
      <div
        onPointerMove={(event) => {
          const pin = (event.target as Element).closest("button[aria-label]")
          const place = points.find(
            (item) => item.label === pin?.getAttribute("aria-label")
          )
          if (place) setPreview(place.id)
        }}
        onPointerLeave={() => setPreview(undefined)}
      >
        <PointMap
          points={points}
          renderMap={() => (
            <>
              {sketch}
              <svg
                aria-hidden
                className="absolute inset-0 size-full"
                viewBox="0 0 260 120"
                preserveAspectRatio="none"
              >
                <path
                  d={routes[location]}
                  className="stroke-primary"
                  fill="none"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx="34"
                  cy="88"
                  r="4"
                  className="fill-background stroke-primary"
                  strokeWidth="2"
                />
              </svg>
            </>
          )}
          label="산책 장소 예시 지도"
          value={highlighted}
          onValueChange={(id) => {
            setPreview(undefined)
            setValue(id)
          }}
        />
      </div>
      <div className="flex items-center gap-2 text-sm">
        <span className="shrink-0">입구</span>
        <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <span
            className="absolute inset-y-0 start-0 bg-primary"
            style={{ width: (lengths[location] / lengths[2]) * 100 + "%" }}
          />
        </span>
        <span>{place.label}</span>
      </div>
    </div>
  )
}
