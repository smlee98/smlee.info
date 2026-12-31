"use client"

import type { ComponentType } from "react"

import Example from "@/features/smlee/examples/block-answer-comparison"
import { ReduceMotion } from "@/features/smlee/primitives"

import "@/features/smlee/foundations/base.css"

const Sample: ComponentType<{ sample: string }> = Example
type Appearance = {
  mode?: "light" | "dark"
  accent?: "blue" | "ocean" | "indigo"
  motion?: "full" | "reduce"
}
export default function Demo({ mode, accent, motion }: Appearance = {}) {
  return (
    <ReduceMotion.Provider value={motion === "reduce"}>
      <div
        data-smlee
        data-mode={mode}
        data-accent={accent}
        data-motion={motion}
        style={{ containerType: "inline-size" }}
      >
        <Sample sample="block-answer-comparison" />
      </div>
    </ReduceMotion.Provider>
  )
}
