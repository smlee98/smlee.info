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
    if (!ctx || !Number.isFinite(spacing) || spacing <= 0) return

    let pointer: { x: number; y: number } | undefined
    let width = 0
    let height = 0
    let renderFrameId: number | null = null

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      const center =
        pointer ??
        (restX !== undefined && restY !== undefined
          ? { x: restX * width, y: restY * height }
          : undefined)
      const offsetX = (width % spacing) / 2
      const offsetY = (height % spacing) / 2

      for (let x = offsetX; x <= width; x += spacing) {
        for (let y = offsetY; y <= height; y += spacing) {
          const distance = center
            ? Math.hypot(x - center.x, y - center.y)
            : Infinity

          let currentRadius = baseRadius
          let currentColor = dotColor
          let currentAlpha = 1.0

          if (distance < interactionRadius) {
            const factor = 1 - distance / interactionRadius
            currentRadius = baseRadius + (activeRadius - baseRadius) * factor
            currentColor = activeDotColor
            currentAlpha =
              activeMinAlpha + (activeMaxAlpha - activeMinAlpha) * factor
          }

          ctx.globalAlpha = currentAlpha
          ctx.beginPath()
          ctx.arc(x, y, currentRadius, 0, Math.PI * 2)
          ctx.fillStyle = currentColor
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1.0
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

      requestAnimationFrame(() => {
        canvas.dataset.ready = "true"
      })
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
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top }
      redraw()
    }

    const leave = () => {
      pointer = undefined
      redraw()
    }

    canvas.addEventListener("pointermove", move)
    canvas.addEventListener("pointerdown", move)
    canvas.addEventListener("pointerleave", leave)

    const resizeObserver = new ResizeObserver(() => resizeCanvas())
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement)

    resizeCanvas()

    return () => {
      canvas.removeEventListener("pointermove", move)
      canvas.removeEventListener("pointerdown", move)
      canvas.removeEventListener("pointerleave", leave)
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
      className={cn(
        "pointer-events-auto absolute inset-0 block opacity-0 transition-opacity! duration-500 data-[ready=true]:opacity-100",
        className
      )}
    />
  )
}
