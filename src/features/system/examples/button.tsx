"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { LoadingDots } from "@/components/ui/lab-feedback"
import { Button } from "@/components/sml/button"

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
  const request = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const reveal = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(
    () => () => {
      clearTimeout(request.current)
      clearTimeout(reveal.current)
    },
    []
  )

  function save() {
    if (request.current !== undefined || loading) return
    setPending(true)
    onLoadingChange?.(true)
    reveal.current = setTimeout(() => setShowLoader(true), 150)
    request.current = setTimeout(() => {
      clearTimeout(reveal.current)
      request.current = undefined
      setPending(false)
      setShowLoader(false)
      toast.success("변경사항을 저장했어요.")
      onLoadingChange?.(false)
    }, 720)
  }
  return (
    <Button
      type="button"
      aria-label="변경사항 저장"
      variant={variant}
      size={size}
      className={size === "lg" ? "min-w-40" : "min-w-36"}
      style={{
        borderRadius:
          radius === "round" ? 999 : radius === "square" ? 4 : undefined,
      }}
      aria-busy={pending || loading}
      aria-disabled={pending || undefined}
      disabled={disabled}
      loading={loading && !pending}
      onClick={save}
    >
      <span className="inline-grid">
        <span
          className={pending ? "invisible [grid-area:1/1]" : "[grid-area:1/1]"}
        >
          변경사항 저장
        </span>
        {pending &&
          (showLoader ? (
            <LoadingDots className="[grid-area:1/1]" />
          ) : (
            <span className="[grid-area:1/1]">저장 중</span>
          ))}
      </span>
    </Button>
  )
}
