"use client"

import { useEffectEvent, useLayoutEffect, useRef } from "react"

type Handlers = {
  reset: () => void
  start: (x: number, box: DOMRect) => void
  move: (x: number, delta: number, velocity: number) => void
  finish: (commit: boolean, velocity: number, age: number) => void
}

const reducedMotion =
  "(prefers-reduced-motion: reduce), (forced-colors: active)"

export function allowsMotion(element: HTMLElement) {
  return (
    !element.closest('[data-ui-motion="reduce"]') &&
    !window.matchMedia(reducedMotion).matches
  )
}

// Native clicks own taps, labels and keyboard activation. Only a horizontal
// drag may commit on pointerup, and its subsequent pointer click is consumed.
export function useHorizontalDrag(
  element: HTMLElement | null,
  handlers: Handlers
) {
  const reset = useEffectEvent(handlers.reset)
  const start = useEffectEvent(handlers.start)
  const move = useEffectEvent(handlers.move)
  const finish = useEffectEvent(handlers.finish)
  const cancel = useRef<() => void>(() => {})

  useLayoutEffect(() => {
    if (!element) return
    const node = element
    let down: PointerEvent | null = null
    let capture: Element | null = null
    let dragging = false
    let height = 0
    let lastX = 0
    let lastTime = 0
    let velocity = 0

    function release() {
      const id = down?.pointerId
      down = null
      if (id !== undefined && capture?.hasPointerCapture(id))
        capture.releasePointerCapture(id)
      capture = null
      window.removeEventListener("blur", abort)
      window.removeEventListener("keydown", escape)
    }
    function abort() {
      if (!down) return
      guardClick()
      release()
      finish(false, 0, 0)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") abort()
    }
    function press(event: PointerEvent) {
      if (
        down ||
        !event.isPrimary ||
        event.button !== 0 ||
        node.matches(":disabled, [data-disabled]")
      )
        return
      down = event
      const box = node.getBoundingClientRect()
      height = box.height
      lastX = event.clientX
      lastTime = event.timeStamp
      velocity = 0
      dragging = false
      // Keep a tap targeted at its original button, even on touch devices.
      capture = (event.target as Element).closest("button") ?? node
      if (event.isTrusted) capture.setPointerCapture(event.pointerId)
      window.addEventListener("blur", abort)
      window.addEventListener("keydown", escape)
      start(lastX, box)
    }
    function track(event: PointerEvent) {
      if (!down || event.pointerId !== down.pointerId) return
      const dx = event.clientX - down.clientX
      const dy = Math.abs(event.clientY - down.clientY)
      if (
        dy > height ||
        (dy >= 6 && dy > Math.abs(dx) && (!dragging || dy > height / 2))
      ) {
        abort()
        return
      }
      if (!dragging && Math.abs(dx) < 4) return
      // Signed viewport px/ms. A stationary pointerup keeps the last sample.
      if (event.clientX === lastX) return
      const elapsed = Math.max(5, event.timeStamp - lastTime)
      velocity = 0.33 * velocity + (0.67 * (event.clientX - lastX)) / elapsed
      lastX = event.clientX
      lastTime = event.timeStamp
      dragging = true
      move(lastX, dx, velocity)
    }
    function stop(event: PointerEvent) {
      if (!down || event.pointerId !== down.pointerId) return
      if (event.type !== "pointerup") return abort()
      // A fast reversal can end between two delivered pointer moves.
      track(event)
      if (!down) return
      if (dragging) guardClick()
      release()
      finish(dragging, velocity, event.timeStamp - lastTime)
    }
    // A cancelled gesture may have no click. The next pointerdown (including
    // one on an associated label outside this node) starts a fresh gesture.
    function guardClick() {
      node.addEventListener("click", blockClick, { capture: true, signal })
      node.ownerDocument.addEventListener("pointerdown", clearGuard, {
        capture: true,
        signal,
      })
    }
    function clearGuard() {
      node.removeEventListener("click", blockClick, true)
      node.ownerDocument.removeEventListener("pointerdown", clearGuard, true)
    }
    function blockClick(event: MouseEvent) {
      if (!event.detail) return
      clearGuard()
      event.preventDefault()
      event.stopPropagation()
    }
    const controller = new AbortController()
    const { signal } = controller
    function resync() {
      abort()
      reset()
    }
    const studio = node.closest("[data-ui-motion]")
    const observer = new MutationObserver(resync)
    if (studio)
      observer.observe(studio, {
        attributes: true,
        attributeFilter: ["data-ui-motion"],
      })
    window
      .matchMedia(reducedMotion)
      .addEventListener("change", resync, { signal })
    cancel.current = abort
    node.addEventListener("pointerdown", press, { signal })
    node.addEventListener("pointermove", track, { signal })
    node.addEventListener("pointerup", stop, { signal })
    node.addEventListener("pointercancel", stop, { signal })
    node.addEventListener("lostpointercapture", stop, { signal })
    return () => {
      release()
      observer.disconnect()
      controller.abort()
    }
  }, [element])
  return cancel
}
