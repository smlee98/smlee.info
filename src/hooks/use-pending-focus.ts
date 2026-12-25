"use client"

import { useLayoutEffect, useRef } from "react"

export function usePendingFocus(pending: boolean) {
  // Native disabled buttons lose focus during the simulated request. Return
  // keyboard focus only when the visitor has not moved on to another control.
  const returnTo = useRef<HTMLButtonElement | null>(null)
  useLayoutEffect(() => {
    if (!pending) {
      if (document.activeElement === document.body)
        returnTo.current?.focus({ preventScroll: true })
      returnTo.current = null
      return
    }
    const cancel = () => {
      returnTo.current = null
    }
    const events = new AbortController()
    for (const type of ["pointerdown", "focusin", "keydown"])
      document.addEventListener(type, cancel, { signal: events.signal })
    return () => events.abort()
  }, [pending])

  return function rememberFocus(button: HTMLButtonElement) {
    if (button === document.activeElement) returnTo.current = button
  }
}
