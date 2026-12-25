"use client"

import { useCallback, useLayoutEffect, useRef, useState } from "react"

export function useChatCopy(
  text: string,
  resetDelay: number,
  onCopySuccess?: () => void
) {
  const [last, setLast] = useState<{
    text: string
    status: "done" | "error"
  } | null>(null)
  if (last && last.text !== text) setLast(null)
  const pending = useRef<symbol | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const cancel = useCallback(() => {
    pending.current = null
    window.clearTimeout(timer.current)
  }, [])

  useLayoutEffect(() => cancel, [text, cancel])

  function reset() {
    cancel()
    setLast(null)
  }

  async function copy() {
    if (pending.current) return
    const request = Symbol()
    pending.current = request
    window.clearTimeout(timer.current)
    let result: "done" | "error"
    try {
      await navigator.clipboard.writeText(text)
      result = "done"
    } catch {
      result = "error"
    }
    if (pending.current !== request) return
    pending.current = null
    setLast({ text, status: result })
    timer.current = window.setTimeout(reset, resetDelay)
    if (result === "done") onCopySuccess?.()
  }

  return { status: last?.status ?? "idle", copy, reset }
}
