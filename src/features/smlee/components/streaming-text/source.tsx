// Adapted from src/components/ui/chat-format.tsx
"use client"

import { useEffect, useRef, type ReactNode } from "react"

import { ActionButton as Action } from "@/features/smlee/components/button"

import type { ResponseStatusProps } from "./props"

import "./style.css"

function TextShimmer({
  active = true,
  children,
  className,
}: {
  active?: boolean
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const node = ref.current
    if (!node || !active || !node.animate) return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const scope = node.closest("[data-motion]")
    let animation: Animation | undefined
    const update = () => {
      animation?.cancel()
      if (!media.matches && scope?.getAttribute("data-motion") !== "reduce") {
        animation = node.animate(
          [{ backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0" }],
          { duration: 1400, iterations: 1, easing: "linear" }
        )
      }
    }
    update()
    const observer = scope ? new MutationObserver(update) : undefined
    if (scope)
      observer?.observe(scope, {
        attributes: true,
        attributeFilter: ["data-motion"],
      })
    media.addEventListener("change", update)
    return () => {
      observer?.disconnect()
      media.removeEventListener("change", update)
      animation?.cancel()
    }
  }, [active])
  return (
    <span ref={ref} data-slot="text-shimmer" className={className}>
      {children}
    </span>
  )
}
export { TextShimmer }

export function ResponseStatus({
  text,
  phase,
  onPause,
  onReplay,
}: ResponseStatusProps) {
  return (
    <div className="smlee-streaming-text">
      <div aria-live="polite" aria-atomic="false">
        <TextShimmer active={phase === "waiting"}>
          {phase === "waiting" ? "답변을 준비하고 있어요." : text}
        </TextShimmer>
      </div>
      {phase === "failed" && (
        <p className="smlee-error">답변이 끊겼어요. 다시 읽어 주세요.</p>
      )}
      {phase === "reading" || phase === "waiting" ? (
        <Action variant="secondary" onClick={onPause}>
          멈추기
        </Action>
      ) : (
        <Action variant="secondary" onClick={onReplay}>
          다시 읽기
        </Action>
      )}
    </div>
  )
}
