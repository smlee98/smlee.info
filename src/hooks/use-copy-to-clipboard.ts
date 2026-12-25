"use client"

import { useCallback, useLayoutEffect, useRef, useState } from "react"
import { useTiks } from "@rexa-developer/tiks/react"
import { useWebHaptics } from "web-haptics/react"

export type CopyState = "idle" | "done" | "error"

export type UseCopyToClipboardOptions = {
  onCopySuccess?: (text: string) => void
  onCopyError?: (error: Error) => void
  resetDelay?: number
}

export function useCopyToClipboard({
  onCopySuccess,
  onCopyError,
  resetDelay = 1500,
}: UseCopyToClipboardOptions = {}) {
  const [state, setState] = useState<CopyState>("idle")
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pending = useRef<symbol | null>(null)

  const { trigger: haptic } = useWebHaptics()
  const { success: tiksSuccess, error: tiksError } = useTiks()

  useLayoutEffect(() => {
    return () => {
      pending.current = null
      if (resetTimeoutRef.current !== null)
        clearTimeout(resetTimeoutRef.current)
    }
  }, [])

  const copy = useCallback(
    async (text: string | (() => string)) => {
      if (pending.current) return
      const request = Symbol()
      pending.current = request
      if (resetTimeoutRef.current !== null)
        clearTimeout(resetTimeoutRef.current)
      setState("idle")

      let finalText: string
      function finish(result: CopyState) {
        pending.current = null
        setState(result)
        resetTimeoutRef.current = setTimeout(() => setState("idle"), resetDelay)
      }
      try {
        finalText = typeof text === "function" ? text() : text
        await navigator.clipboard.writeText(finalText)
      } catch (error) {
        if (pending.current !== request) return
        finish("error")
        haptic("error")
        tiksError()
        onCopyError?.(error instanceof Error ? error : new Error("Copy failed"))
        return
      }
      if (pending.current !== request) return
      finish("done")
      haptic("success")
      tiksSuccess()
      onCopySuccess?.(finalText)
    },
    [onCopySuccess, onCopyError, haptic, tiksSuccess, tiksError, resetDelay]
  )

  return { state, copy } as const
}
