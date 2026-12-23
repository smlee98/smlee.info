"use client"

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react"

import { useIsClient } from "@/hooks/use-is-client"

export function PreviewFrame({
  slug,
  detail = false,
  eager = false,
  configurable = false,
  children,
}: {
  slug: string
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
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true)
      },
      { rootMargin: "680px 0px" }
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [detail, eager, near])
  return (
    <div
      ref={ref}
      data-ui-demo={detail ? undefined : slug}
      data-configurable={configurable}
      className={detail ? "showcase-detail" : "showcase-frame"}
    >
      <Suspense
        fallback={
          <span
            data-preview-loading=""
            role="status"
            className="text-sm text-muted-foreground"
          >
            불러오는 중…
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
  children,
  inventory,
  connect,
}: {
  children: ReactNode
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
      .querySelectorAll("[data-demo]")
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
    <div className="showcase-collection" ref={ref}>
      {children}
    </div>
  )
}
