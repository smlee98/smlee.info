"use client"

import { useLayoutEffect, useRef, useState } from "react"

// A disabled button alone cannot block a second submit in the same render.
// Only the current mounted form may apply the result or announce success.
export function useSingleRequest() {
  const active = useRef<symbol | null>(null)
  const restore = useRef<HTMLElement | null>(null)
  const [pending, setPending] = useState(false)
  useLayoutEffect(() => {
    if (pending) return
    const node = restore.current
    restore.current = null
    if (!node?.isConnected) return
    // Native disabled controls drop focus. Never steal it if the user moved on.
    const owner = node.ownerDocument
    if (
      owner.activeElement === owner.body ||
      owner.activeElement === node.closest('[role="dialog"]')
    )
      node.focus({ preventScroll: true })
  }, [pending])
  useLayoutEffect(
    () => () => {
      active.current = null
      restore.current = null
    },
    []
  )

  // On failure, restore the trigger unless the form focuses an invalid field.
  // Persistent actions can also specify a return target (e.g. a menu trigger
  // whose selected option unmounts before the request settles).
  async function run<T>(
    action: () => T | Promise<T>,
    {
      restoreFocusOnError = true,
      returnFocusTo,
    }: {
      restoreFocusOnError?: boolean
      returnFocusTo?: HTMLElement
    } = {}
  ) {
    if (active.current) return
    const token = Symbol()
    const origin = restoreFocusOnError ? document.activeElement : null
    restore.current = returnFocusTo ?? null
    active.current = token
    setPending(true)
    try {
      const value = await action()
      if (active.current === token) return { ok: true as const, value }
    } catch (error) {
      if (active.current === token) {
        if (origin instanceof HTMLElement) restore.current ??= origin
        return { ok: false as const, error }
      }
    } finally {
      if (active.current === token) {
        active.current = null
        setPending(false)
      }
    }
  }
  function cancel() {
    active.current = null
    restore.current = null
    setPending(false)
  }
  return { pending, run, cancel }
}
