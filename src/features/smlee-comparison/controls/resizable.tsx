"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import * as ResizablePrimitive from "react-resizable-panels"

import styles from "./tools.module.css"

type ResizableProps = {
  first: ReactNode
  second: ReactNode
  label: string
  axis?: "x" | "y"
  ratio: number
  onResize: (ratio: number) => void
  compact?: boolean
}

export function Resizable({
  first,
  second,
  label,
  axis = "x",
  ratio,
  onResize,
  compact = false,
}: ResizableProps) {
  const id = useId()
  const firstId = id + "-first"
  const secondId = id + "-second"
  const ref = useRef<HTMLDivElement>(null)
  const handle = useRef<HTMLDivElement>(null)
  const group = ResizablePrimitive.useGroupRef()
  const [stacked, setStacked] = useState(false)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<AbortController | null>(null)
  const vertical = axis === "y" || stacked
  const limit = compact ? 32 : 25
  const minimum = limit + "%"
  const size = Math.max(limit, Math.min(100 - limit, ratio * 100))

  useEffect(() => {
    const panels = group.current
    if (!panels) return
    const current = panels.getLayout()[firstId]
    if (current !== undefined && Math.abs(current - size) > 0.0001) {
      panels.setLayout({ [firstId]: size, [secondId]: 100 - size })
    }
  }, [firstId, group, secondId, size, vertical])

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      const em = parseFloat(getComputedStyle(element).fontSize)
      setStacked(width < (compact ? 6.5 : 24) * em)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      drag.current?.abort()
    }
  }, [compact])

  function start(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || drag.current) return
    if (!group.current || !handle.current) return
    const rect = handle.current.getBoundingClientRect()
    const distance = vertical
      ? Math.abs(event.clientY - rect.top - rect.height / 2)
      : Math.abs(event.clientX - rect.left - rect.width / 2)
    if (distance > 22) return
    const initial = group.current.getLayout()
    const controller = new AbortController()
    const { signal } = controller
    const pointer = event.pointerId
    drag.current = controller
    setDragging(true)
    function finish() {
      setDragging(false)
      controller.abort()
      drag.current = null
    }
    function cancel() {
      finish()
      // The panel library ends its drag on document pointerup, not pointercancel.
      // End its session before restoring the layout so pointerleave cannot resize it.
      document.dispatchEvent(
        new PointerEvent("pointerup", { pointerId: pointer })
      )
      group.current?.setLayout(initial)
    }
    window.addEventListener(
      "pointerup",
      (e) => {
        if (e.pointerId === pointer) finish()
      },
      { signal, capture: true }
    )
    window.addEventListener(
      "pointercancel",
      (e) => {
        if (e.pointerId === pointer) cancel()
      },
      { signal, capture: true }
    )
    window.addEventListener("blur", cancel, { signal })
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "Escape") return
        e.preventDefault()
        cancel()
      },
      { signal, capture: true }
    )
  }

  return (
    <div
      className={styles.resize}
      data-compact={compact}
      data-axis={vertical ? "y" : "x"}
      ref={ref}
    >
      <ResizablePrimitive.Group
        data-slot="resizable-panel-group"
        className={styles.group}
        groupRef={group}
        orientation={vertical ? "vertical" : "horizontal"}
        defaultLayout={{ [firstId]: size, [secondId]: 100 - size }}
        resizeTargetMinimumSize={{ coarse: 44, fine: 44 }}
        onPointerDownCapture={start}
        onLayoutChange={(layout) => {
          const next = layout[firstId]
          if (typeof next === "number") onResize(next / 100)
        }}
      >
        <ResizablePrimitive.Panel
          data-slot="resizable-panel"
          id={firstId}
          minSize={minimum}
          defaultSize="50%"
        >
          <div className={styles.pane}>
            <div className={styles.content}>
              {first}
              <span className={styles.ratio}>{Math.round(size)}%</span>
            </div>
          </div>
        </ResizablePrimitive.Panel>
        <ResizablePrimitive.Separator
          elementRef={handle}
          data-slot="resizable-handle"
          aria-label={label}
          aria-valuetext={Math.round(size) + "%"}
          className={styles.handle}
          data-dragging={dragging}
          onKeyDownCapture={(event) => {
            if (event.key !== "Enter") return
            event.preventDefault()
            group.current?.setLayout({ [firstId]: 50, [secondId]: 50 })
          }}
        >
          <span aria-hidden />
        </ResizablePrimitive.Separator>
        <ResizablePrimitive.Panel
          data-slot="resizable-panel"
          id={secondId}
          minSize={minimum}
          defaultSize="50%"
        >
          <div className={styles.pane}>
            <div className={styles.content}>
              {second}
              <span className={styles.ratio}>{100 - Math.round(size)}%</span>
            </div>
          </div>
        </ResizablePrimitive.Panel>
      </ResizablePrimitive.Group>
    </div>
  )
}
