"use client"

import { useCallback, useId, useRef } from "react"

// Sonner updates a live toast by ID, but cannot revive one already animating out.
export function useToastOptions() {
  const scope = useId()
  const generations = useRef(new Map<string, number>())
  return useCallback(
    (action = "default") => {
      const current = generations.current.get(action) ?? 0
      const release = () => {
        generations.current.set(action, current + 1)
      }
      return {
        id: scope + ":" + action + ":" + current,
        onAutoClose: release,
        onDismiss: release,
      }
    },
    [scope]
  )
}
