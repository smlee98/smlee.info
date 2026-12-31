import * as React from "react"

export type Direction = string | number

export function inside(rect: DOMRect, x: number, y: number) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
}
export function switchOffset(
  root: Pick<DOMRect, "left" | "right">,
  thumb: Pick<DOMRect, "left" | "right">,
  padding: number,
  rtl: boolean
) {
  const start = rtl ? root.right - thumb.right : thumb.left - root.left
  return start - padding
}
export function switchTravel(
  root: Pick<DOMRect, "width">,
  thumb: Pick<DOMRect, "width">,
  padding: number
) {
  return Math.max(0, root.width - thumb.width - 2 * padding)
}
export function switchPosition(initial: number, delta: number, travel: number) {
  return Math.min(travel, Math.max(0, initial + delta))
}
export function switchResult(
  checked: boolean,
  position: number,
  travel: number
) {
  return position === travel / 2 ? checked : position > travel / 2
}
export function sliderValue(
  x: number,
  left: number,
  width: number,
  min: number,
  max: number,
  step: number,
  thumbWidth: number
) {
  const span = Math.max(1, width - thumbWidth)
  const fraction = (x - left - thumbWidth / 2) / span
  const value = min + Math.round((fraction * (max - min)) / step) * step
  return Math.min(max, Math.max(min, Number(value.toFixed(10))))
}

type Contact = {
  target: HTMLElement
  pointer: number
  x: number
  y: number
  dragging: boolean
  listeners: AbortController
  rollback: () => void
}

export function pointerAction(
  x: number,
  y: number,
  touch: boolean,
  dragging: boolean
) {
  if (touch && !dragging && Math.abs(y) > 4 && Math.abs(y) > Math.abs(x))
    return "scroll"
  return dragging || Math.abs(x) > 4 ? "drag" : "hold"
}

export function useGesture<T extends HTMLElement>(
  blocked: boolean,
  direction?: Direction
) {
  const current = React.useRef<Contact | null>(null)
  const ignored = React.useRef<number | null>(null)
  const cancel = React.useCallback(() => {
    const contact = current.current
    if (!contact) return
    current.current = null
    ignored.current = contact.pointer
    contact.listeners.abort()
    if (contact.target.hasPointerCapture(contact.pointer))
      contact.target.releasePointerCapture(contact.pointer)
    contact.rollback()
  }, [])
  React.useLayoutEffect(
    () => () => {
      const contact = current.current
      if (!contact) return
      contact.listeners.abort()
      if (contact.target.isConnected) cancel()
      else current.current = null
    },
    [cancel, blocked, direction]
  )
  function start(event: React.PointerEvent<T>, rollback: () => void) {
    if (blocked || !event.isPrimary || event.button !== 0 || current.current)
      return false
    const target = event.currentTarget
    const listeners = new AbortController()
    const signal = listeners.signal
    ignored.current = null
    current.current = {
      target,
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
      listeners,
      rollback,
    }
    target.setPointerCapture(event.pointerId)
    target.ownerDocument.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") cancel()
      },
      { signal, capture: true }
    )
    target.ownerDocument.defaultView?.addEventListener("blur", cancel, {
      signal,
    })
    return true
  }
  function move(event: React.PointerEvent<T>) {
    const contact = current.current
    if (!contact || event.pointerId !== contact.pointer) return
    const action = pointerAction(
      event.clientX - contact.x,
      event.clientY - contact.y,
      event.pointerType === "touch",
      contact.dragging
    )
    if (action === "scroll") {
      cancel()
      return
    }
    contact.dragging = action === "drag"
    return contact
  }
  function finish(event: React.PointerEvent<T>) {
    const contact = move(event)
    if (contact) {
      current.current = null
      contact.listeners.abort()
    }
    return contact
  }
  function interrupt(event: React.PointerEvent<T>) {
    if (event.pointerId === current.current?.pointer) cancel()
  }
  function suppressNextClick(pointer: number) {
    ignored.current = pointer
  }
  function blockClick(event: React.MouseEvent<T>) {
    const native = event.nativeEvent
    const suppressed =
      ignored.current !== null &&
      event.detail > 0 &&
      (!("pointerId" in native) || native.pointerId === ignored.current)
    if (suppressed || blocked) {
      event.preventDefault()
      event.stopPropagation()
      if (suppressed) ignored.current = null
    }
  }
  return {
    start,
    move,
    finish,
    interrupt,
    cancel,
    blockClick,
    suppressNextClick,
  }
}
const navigationKeys = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
])
export function useKeyPressure(
  kind: "switch" | "slider",
  disabled: boolean,
  direction?: Direction
) {
  const [held, setHeld] = React.useState<{
    key: string
    direction?: Direction
  } | null>(null)
  const cancelSpace = React.useRef(false)
  const active = held !== null && !disabled && held.direction === direction
  if (held && !active) setHeld(null)
  React.useLayoutEffect(() => {
    cancelSpace.current = true
  }, [disabled, direction])
  function clear() {
    if (held?.key === " ") cancelSpace.current = true
    setHeld(null)
  }
  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") clear()
    if (kind === "switch" && event.key === "Enter" && event.repeat)
      event.preventDefault()
    if (disabled || event.defaultPrevented || event.repeat) return
    const relevant =
      kind === "slider"
        ? navigationKeys.has(event.key)
        : event.key === "Enter" || event.key === " "
    if (relevant) {
      cancelSpace.current = false
      setHeld({ key: event.key, direction })
    }
  }
  function onKeyUp(event: React.KeyboardEvent) {
    if (kind === "switch" && event.key === " " && cancelSpace.current)
      event.preventDefault()
    if (held?.key === event.key) setHeld(null)
  }
  return { pressed: active, clear, onKeyDown, onKeyUp }
}
