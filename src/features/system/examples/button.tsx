"use client"

import { useEffect, useRef, useState } from "react"
import { Check } from "lucide-react"

import { usePendingFocus } from "@/hooks/use-pending-focus"
import { Button } from "@/components/ui/button"

export default function Example({
  variant = "default",
  size = "lg",
  loading = false,
  radius = "default",
  disabled = false,
  onLoadingChange,
}: {
  variant?: React.ComponentProps<typeof Button>["variant"]
  size?: "sm" | "default" | "lg"
  loading?: boolean
  radius?: "default" | "round" | "square"
  disabled?: boolean
  onLoadingChange?: (next: boolean) => void
} = {}) {
  const [pending, setPending] = useState(false)
  const [showLoader, setShowLoader] = useState(false)
  const [saved, setSaved] = useState(false)
  const request = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const reveal = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(
    () => () => {
      clearTimeout(request.current)
      clearTimeout(reveal.current)
    },
    []
  )

  const rememberFocus = usePendingFocus(pending)

  function save(event: React.MouseEvent<HTMLButtonElement>) {
    if (request.current !== undefined || loading) return
    rememberFocus(event.currentTarget)
    setSaved(false)
    setPending(true)
    onLoadingChange?.(true)
    reveal.current = setTimeout(() => setShowLoader(true), 150)
    request.current = setTimeout(() => {
      clearTimeout(reveal.current)
      request.current = undefined
      setPending(false)
      setShowLoader(false)
      setSaved(true)
      onLoadingChange?.(false)
    }, 720)
  }
  return (
    <Button
      variant={variant}
      size={size}
      className={size === "lg" ? "min-w-40" : "min-w-36"}
      style={{
        borderRadius:
          radius === "round" ? 999 : radius === "square" ? 4 : undefined,
      }}
      aria-busy={pending || loading}
      disabled={disabled || pending}
      loading={showLoader || loading}
      onClick={save}
    >
      {saved && <Check aria-hidden />}
      <span aria-live="polite">{saved ? "저장했어요" : "변경사항 저장"}</span>
    </Button>
  )
}
