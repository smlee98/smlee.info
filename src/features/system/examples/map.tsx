"use client"

import { useState } from "react"

import { PointMap } from "@/components/ui/display"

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
    <path
      d="M75 48L85 56L105 51L121 57L132 65L159 71L174 67"
      className="stroke-blue-600 dark:stroke-blue-400"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="2 3"
      fill="none"
    />
  </svg>
)
export default function Example() {
  const [value, setValue] = useState("forest")
  return (
    <div className="w-full max-w-xl [&_[data-slot=map-view]]:aspect-[2/1] [&_[data-slot=map-view]]:h-auto">
      <PointMap
        points={points}
        renderMap={() => sketch}
        label="산책 장소 예시 지도"
        value={value}
        onValueChange={setValue}
      />
    </div>
  )
}
