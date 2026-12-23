"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"

export function ScrollScene({
  title,
  progress = false,
  children,
}: {
  title: string
  progress?: boolean
  children: ReactNode
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLElement>(null)
  const content = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = scroller.current
    if (!node) return
    let frame = 0
    const measure = () => {
      const total = node.scrollHeight - node.clientHeight
      bar.current?.style.setProperty(
        "--lab-progress",
        String(total > 0 ? Math.min(1, node.scrollTop / total) : 0)
      )
      heading.current?.toggleAttribute("data-condensed", node.scrollTop > 50)
    }
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    const observer = new ResizeObserver(update)
    observer.observe(node)
    if (content.current) observer.observe(content.current)
    node.addEventListener("scroll", update, { passive: true })
    measure()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      node.removeEventListener("scroll", update)
    }
  }, [])
  return (
    <div
      ref={scroller}
      tabIndex={0}
      aria-label={title}
      role="region"
      className="relative h-52 overflow-auto overscroll-contain rounded-2xl border bg-popover outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
      data-slot="lab-scroll-scene"
    >
      <header
        ref={heading}
        data-slot="lab-scroll-header"
        className="sticky top-0 z-10 grid min-h-10 items-center bg-popover/95 px-3 text-xs font-medium text-muted-foreground backdrop-blur-sm"
      >
        <span>{title}</span>
        {progress && (
          <div aria-hidden ref={bar} data-slot="lab-scroll-progress" />
        )}
      </header>
      <div ref={content} className="space-y-3 px-3 pb-5">
        {children}
      </div>
    </div>
  )
}

export function ScrollReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          node.dataset.revealed = ""
          observer.disconnect()
        }
      },
      { root: node.closest('[data-slot="lab-scroll-scene"]'), threshold: 0.18 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} data-slot="lab-scroll-reveal">
      {children}
    </div>
  )
}

export function Marquee({
  children,
  paused = false,
  reverse = false,
}: {
  children: ReactNode
  paused?: boolean
  reverse?: boolean
}) {
  const segment = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const [copies, setCopies] = useState(2)
  useEffect(() => {
    const row = segment.current,
      track = rail.current
    if (!row || !track) return
    const compute = () => {
      const width = row.offsetWidth
      if (!width) return
      track.style.setProperty("--lab-marquee-duration", width / 40 + "s")
      track.style.setProperty("--lab-marquee-travel", -width + "px")
      setCopies(
        Math.max(
          2,
          Math.ceil((track.parentElement?.clientWidth ?? 0) / width) + 1
        )
      )
    }
    compute()
    const ro = new ResizeObserver(compute)
    ro.observe(row)
    if (track.parentElement) ro.observe(track.parentElement)
    return () => ro.disconnect()
  }, [children])
  return (
    <div
      data-slot="lab-marquee"
      data-paused={paused ? "" : undefined}
      className="overflow-hidden"
    >
      <div
        ref={rail}
        data-slot="lab-marquee-track"
        data-reverse={reverse ? "" : undefined}
        className="flex w-max"
      >
        {Array.from({ length: copies }, (_, i) => (
          <div
            key={i}
            ref={i === 0 ? segment : undefined}
            aria-hidden={i > 0 ? true : undefined}
            inert={i > 0 ? true : undefined}
            className="flex shrink-0 items-center gap-2.5 pe-2.5"
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  )
}

export function FlipCard({
  front,
  back,
  flipped,
  className,
}: {
  front: ReactNode
  back: ReactNode
  flipped: boolean
  className?: string
}) {
  return (
    <div data-slot="lab-flip-stage" className={cn("relative", className)}>
      <div
        data-slot="lab-flip-card"
        data-flipped={flipped ? "" : undefined}
        className="grid"
      >
        <div
          data-slot="lab-flip-face"
          aria-hidden={flipped || undefined}
          inert={flipped || undefined}
        >
          {front}
        </div>
        <div
          data-slot="lab-flip-face"
          data-face="back"
          aria-hidden={!flipped || undefined}
          inert={!flipped || undefined}
        >
          {back}
        </div>
      </div>
    </div>
  )
}

export function TiltCard({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const surface = useRef<HTMLDivElement>(null)
  const reset = () => {
    const node = surface.current
    if (!node) return
    for (const prop of [
      "--lab-tilt-x",
      "--lab-tilt-y",
      "--lab-tilt-light-x",
      "--lab-tilt-light-y",
    ])
      node.style.removeProperty(prop)
    delete node.dataset.tilting
  }
  return (
    <div
      className={className}
      data-slot="lab-tilt-stage"
      onPointerMove={(event) => {
        if (
          event.pointerType === "touch" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches ||
          event.currentTarget.closest('[data-ui-motion="reduce"]')
        )
          return
        const node = surface.current
        if (!node) return
        const rect = event.currentTarget.getBoundingClientRect()
        const x = Math.max(
          0,
          Math.min(1, (event.clientX - rect.x) / rect.width)
        )
        const y = Math.max(
          0,
          Math.min(1, (event.clientY - rect.y) / rect.height)
        )
        node.style.setProperty("--lab-tilt-x", (0.5 - y) * 28 + "deg")
        node.style.setProperty("--lab-tilt-y", (x - 0.5) * 28 + "deg")
        node.style.setProperty("--lab-tilt-light-x", x * 100 + "%")
        node.style.setProperty("--lab-tilt-light-y", y * 100 + "%")
        node.dataset.tilting = ""
      }}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <div ref={surface} data-slot="lab-tilt-card">
        {children}
      </div>
    </div>
  )
}

export function FloatingMark({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="lab-floating-mark"
      className="relative flex w-fit flex-col items-center gap-2"
    >
      <div data-slot="lab-mark-object">{children}</div>
      <span
        aria-hidden
        data-slot="lab-mark-shadow"
        className="h-1.5 w-9 rounded-full bg-foreground/25 blur-[3px]"
      />
    </div>
  )
}

/** Mount only for the event that requests emphasis; run IDs can deliberately restart it. */
export function EdgeGlow({
  active,
  color = "var(--ui-action, #0084ff)",
  children,
}: {
  active: boolean
  color?: string
  children: ReactNode
}) {
  return (
    <div
      className="relative isolate"
      data-slot="lab-glow"
      style={{ "--lab-glow-color": color } as CSSProperties}
    >
      {children}
      {active && <span aria-hidden data-slot="lab-glow-ring" />}
    </div>
  )
}
