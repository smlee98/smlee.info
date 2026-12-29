"use client"

import { useLayoutEffect } from "react"
import { useSearchParams } from "next/navigation"

import { palette } from "@/config/studio"
import type { Block } from "@/features/system/data/showcase"

import { BlockStage } from "./block-preview"

export function DetachedBlock({ item }: { item: Block }) {
  const query = useSearchParams()
  const color = query.get("accent")
  const accent = color && Object.hasOwn(palette, color) ? color : "#0084ff"
  const reduce = query.get("reduce") === "1"
  useLayoutEffect(() => {
    const style = document.documentElement.style
    style.setProperty("--studio-accent", accent)
    return () => {
      style.removeProperty("--studio-accent")
    }
  }, [accent])

  return (
    <main
      className="showcase-doc"
      data-ui-theme="studio"
      data-studio-blue={accent === "#0084ff"}
      data-studio-accent={accent}
      data-ui-motion={reduce ? "reduce" : "auto"}
    >
      <BlockStage item={item} detached />
    </main>
  )
}
