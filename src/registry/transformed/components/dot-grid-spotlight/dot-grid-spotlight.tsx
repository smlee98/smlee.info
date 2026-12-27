"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

export type DotGridSpotlightProps = {
  /**
   * The base color of the default/inactive dots.
   * @default "rgba(255, 255, 255, 0.05)"
   */
  dotColor?: string

  /**
   * The color of the active dots when illuminated by the cursor's spotlight.
   * @default "rgba(255, 255, 255, 0.1)"
   */
  activeDotColor?: string

  /**
   * The distance (in pixels) between each dot in the grid.
   * @default 10
   */
  spacing?: number

  /**
   * The default radius of the dots when they are outside the interaction area.
   * @default 1
   */
  baseRadius?: number

  /**
   * The maximum radius of a dot when it is at the exact center of the cursor.
   * @default 2
   */
  activeRadius?: number

  /**
   * The radius (in pixels) of the interaction area (spotlight) around the cursor.
   * @default 128
   */
  interactionRadius?: number

  /**
   * The maximum opacity (alpha) at the exact center of the spotlight.
   * Accepts a value between `0` and `1` (e.g., `1` for full opacity).
   * @default 1.0
   */
  activeMaxAlpha?: number

  /**
   * The minimum opacity (alpha) at the outer edge of the spotlight.
   * Accepts a value between `0` and `1` (e.g., a low value for a soft, subtle fade).
   * @default 0.5
   */
  activeMinAlpha?: number

  /**
   * Optional CSS class name to apply to the canvas or its wrapper.
   */
  className?: string

  /** 포인터가 없을 때의 조명 위치예요. 각 축은 0~1 사이의 비율이에요. */
  restingPosition?: { x: number; y: number }
}

export function DotGridSpotlight({
  dotColor = "rgba(255, 255, 255, 0.05)",
  activeDotColor = "rgba(255, 255, 255, 0.1)",
  spacing = 10,
  baseRadius = 1,
  activeRadius = 2,
  interactionRadius = 128,
  activeMaxAlpha = 1.0,
  activeMinAlpha = 0.5,
  className,
  restingPosition,
}: DotGridSpotlightProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const restX = restingPosition?.x
  const restY = restingPosition?.y

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx || !Number.isFinite(spacing) || spacing < 1) return
    const inset = Math.max(0, baseRadius, activeRadius)
    const style = getComputedStyle(canvas)

    let pointer: { x: number; y: number } | undefined
    let width = 0
    let height = 0
    let renderFrameId: number | null = null

    const draw = () => {
      // The theme can change a CSS variable without changing the color prop.
      const baseColor = style.borderTopColor
      const highlight = style.color
      ctx.clearRect(0, 0, width, height)

      const center =
        pointer ??
        (restX !== undefined && restY !== undefined
          ? { x: restX * width, y: restY * height }
          : undefined)
      const dx =
        (width -
          Math.max(0, Math.floor((width - 2 * inset) / spacing)) * spacing) /
        2
      const dy =
        (height -
          Math.max(0, Math.floor((height - 2 * inset) / spacing)) * spacing) /
        2
      const range = Number.isFinite(interactionRadius)
        ? Math.max(0, interactionRadius)
        : 0
      const paint = (
        x: number,
        y: number,
        radius: number,
        color: string,
        alpha: number
      ) => {
        if (radius <= 0 || !Number.isFinite(radius)) return
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fill()
      }
      for (let x = dx; x <= width - dx + 0.01; x += spacing) {
        for (let y = dy; y <= height - dy + 0.01; y += spacing) {
          const distance2 = center
            ? (x - center.x) ** 2 + (y - center.y) ** 2
            : Infinity
          if (distance2 >= range * range) {
            paint(x, y, baseRadius, baseColor, 1)
            continue
          }
          // A smooth falloff brings both the radius and the two inks back to rest.
          const t = 1 - Math.sqrt(distance2) / range
          const light = t * t * (3 - 2 * t)
          const radius = baseRadius + (activeRadius - baseRadius) * light
          const alpha =
            activeMinAlpha + (activeMaxAlpha - activeMinAlpha) * light
          paint(x, y, baseRadius, baseColor, 1 - light)
          paint(x, y, radius, highlight, alpha * Math.min(1, light * 4))
        }
      }
      ctx.globalAlpha = 1
    }

    const resizeCanvas = () => {
      const parent = canvas.parentElement
      if (!parent) return

      const dpr = window.devicePixelRatio || 1
      width = parent.clientWidth
      height = parent.clientHeight

      if (width === 0 || height === 0) return

      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.scale(dpr, dpr)

      draw()

      canvas.dataset.ready = "true"
    }

    const redraw = () => {
      if (renderFrameId !== null) return
      renderFrameId = requestAnimationFrame(() => {
        draw()
        renderFrameId = null
      })
    }

    const move = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointer = {
        x: ((event.clientX - rect.left) * width) / rect.width,
        y: ((event.clientY - rect.top) * height) / rect.height,
      }
      redraw()
    }

    const leave = () => {
      pointer = undefined
      redraw()
    }

    canvas.addEventListener("pointermove", move)
    canvas.addEventListener("pointerdown", move)
    canvas.addEventListener("pointerleave", leave)
    canvas.addEventListener("pointercancel", leave)
    window.addEventListener("blur", leave)

    const resizeObserver = new ResizeObserver(() => resizeCanvas())
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement)

    resizeCanvas()

    return () => {
      canvas.removeEventListener("pointermove", move)
      canvas.removeEventListener("pointerdown", move)
      canvas.removeEventListener("pointerleave", leave)
      canvas.removeEventListener("pointercancel", leave)
      window.removeEventListener("blur", leave)
      resizeObserver.disconnect()
      if (renderFrameId !== null) cancelAnimationFrame(renderFrameId)
    }
  }, [
    restX,
    restY,
    spacing,
    baseRadius,
    activeRadius,
    interactionRadius,
    dotColor,
    activeDotColor,
    activeMaxAlpha,
    activeMinAlpha,
  ])

  return (
    <canvas
      ref={canvasRef}
      data-ready="false"
      aria-hidden="true"
      style={{ borderColor: dotColor, color: activeDotColor }}
      className={cn(
        "pointer-events-auto absolute inset-0 block opacity-0 data-[ready=true]:opacity-100 motion-safe:transition-opacity motion-safe:duration-300",
        className
      )}
    />
  )
}
