"use client"

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react"

import { useIsClient } from "@/hooks/use-is-client"

// All cards use the same preload distance. Stop observing each one after it mounts.
const waiting = new Map<Element, () => void>()
let preload: IntersectionObserver | undefined

function observePreview(node: Element, reveal: () => void) {
  preload ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) waiting.get(entry.target)?.()
      }
    },
    { rootMargin: "680px 0px" }
  )
  waiting.set(node, reveal)
  preload.observe(node)
  return () => {
    waiting.delete(node)
    preload?.unobserve(node)
    if (!waiting.size) {
      preload?.disconnect()
      preload = undefined
    }
  }
}

export function PreviewFrame({
  slug,
  className,
  detail = false,
  eager = false,
  configurable = false,
  children,
}: {
  slug: string
  className?: string
  detail?: boolean
  eager?: boolean
  configurable?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const hydrated = useIsClient()
  const visible = hydrated && (detail || eager || near)
  useEffect(() => {
    if (detail || eager || near || !ref.current) return
    return observePreview(ref.current, () => setNear(true))
  }, [detail, eager, near])
  return (
    <div
      ref={ref}
      data-ui-demo={detail ? undefined : slug}
      data-configurable={configurable}
      className={detail ? "showcase-detail" : (className ?? "showcase-frame")}
    >
      <Suspense
        fallback={
          <span
            data-preview-loading=""
            role={detail ? "status" : undefined}
            className="flex gap-1 text-muted-foreground"
          >
            <span className="sr-only">불러오는 중…</span>
            <span
              aria-hidden
              className="size-1.5 rounded-full bg-current opacity-30"
            />
            <span
              aria-hidden
              className="size-1.5 rounded-full bg-current opacity-50"
            />
            <span
              aria-hidden
              className="size-1.5 rounded-full bg-current opacity-30"
            />
          </span>
        }
      >
        {visible ? (
          children
        ) : (
          <span
            data-preview-loading=""
            className="size-3 rounded-full bg-foreground/10"
          />
        )}
      </Suspense>
    </div>
  )
}

export function PreviewCollection({
  className = "showcase-collection",
  children,
  inventory,
  connect,
}: {
  children: ReactNode
  className?: string
  inventory: readonly unknown[]
  connect?: (root: HTMLElement) => (() => void) | undefined
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const observer = new IntersectionObserver((batch) => {
      for (const { target, isIntersecting } of batch) {
        target.toggleAttribute("data-offscreen", !isIntersecting)
      }
    })
    root
      .querySelectorAll("[data-demo], [data-showcase-item]")
      .forEach((node) => observer.observe(node))
    function syncVisibility() {
      root?.toggleAttribute("data-paused", document.hidden)
    }
    const disconnect = connect?.(root)
    syncVisibility()
    document.addEventListener("visibilitychange", syncVisibility)
    return () => {
      disconnect?.()
      observer.disconnect()
      document.removeEventListener("visibilitychange", syncVisibility)
    }
  }, [connect, inventory])
  return (
    <div className={className} ref={ref}>
      {children}
    </div>
  )
}
