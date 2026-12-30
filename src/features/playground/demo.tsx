"use client"

import { createContext, useState } from "react"

import { useMediaQuery } from "@/hooks/use-media-query"
import { Slider } from "@/components/sml/slider"
import { ProgressRing } from "@/registry/components/progress-ring"

import { settings } from "./catalog"
import { Demo } from "./secondary"

export { Demo }
export const ReducePreviewMotion = createContext(false)
// Embedded previews should not modify the visitor's drafts in the editor.
export function StandaloneDemo({ slug }: { slug: string }) {
  const [values, setValues] = useState(() => settings(slug))
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)")
  // The home preview exposes just the value control. The transfer workflow
  // belongs to the gallery and would move the following section on load.
  if (slug === "progress-ring") {
    const value = Number(values.percent)
    return (
      <div className="flex flex-col items-center gap-2">
        <ProgressRing
          color="var(--show-accent)"
          value={value}
          size={+values.size}
          reduceMotion={reduce}
        />
        <Slider
          className="w-32"
          labels={["진행률 조절"]}
          value={[value]}
          onValueChange={([next]) =>
            setValues((previous) => ({ ...previous, percent: String(next) }))
          }
        />
      </div>
    )
  }
  return (
    <Demo
      slug={slug}
      values={{ ...values, color: "var(--show-accent)" }}
      update={(key, value) =>
        setValues((previous) => ({ ...previous, [key]: value }))
      }
    />
  )
}
