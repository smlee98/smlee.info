"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Resizable } from "@/features/smlee/components/resizable"

export default function Example() {
  const [ratio, set] = useState(0.45),
    [song, choose] = useState("바람의 노래")
  return (
    <div className="smlee-stack">
      <span>목록 너비 {Math.round(ratio * 100)}%</span>
      <Resizable
        axis="x"
        minFirst={120}
        minSecond={120}
        ratio={ratio}
        onResize={set}
      >
        <div className="smlee-stack">
          {["바람의 노래", "숲의 밤", "첫 장면"].map((x) => (
            <ActionButton key={x} variant="secondary" onClick={() => choose(x)}>
              {x}
            </ActionButton>
          ))}
        </div>
        <div>
          <strong>{song}</strong>
          <p>4분 18초 · 피아노 독주</p>
        </div>
      </Resizable>
    </div>
  )
}
