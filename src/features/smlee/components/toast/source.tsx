// Adapted from src/components/ui/alert.tsx
"use client"

import type * as React from "react"
import { useEffect, useRef, useState } from "react"
import { Check, CheckCircle2, X } from "lucide-react"

import { ActionButton as Action } from "@/features/smlee/components/button"

import type { ToastProps } from "./props"

import "./style.css"

function Alert({
  className,

  ...props
}: React.ComponentProps<"div">) {
  return (
    <div data-slot="alert" role="status" className={className} {...props} />
  )
}
function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return <div data-slot="alert-description" className={className} {...props} />
}
function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-action" className={className} {...props} />
}
export { Alert, AlertDescription, AlertAction }

export function Toast({
  id,
  message,
  onDismiss,
  onUndo,
  duration = 4000,
  variant,
}: ToastProps) {
  const [hold, pause] = useState(false),
    [busy, set] = useState(false),
    [error, fail] = useState(false)
  const dismiss = useRef(onDismiss)
  useEffect(() => {
    dismiss.current = onDismiss
  }, [onDismiss])
  useEffect(() => {
    if (hold || busy || error) return
    const time = setTimeout(() => dismiss.current(), duration)
    return () => clearTimeout(time)
  }, [id, hold, busy, error, duration])
  return (
    <Alert
      className="smlee-toast"
      role="group"
      aria-label="작업 알림"
      onMouseEnter={() => pause(true)}
      onMouseLeave={() => pause(false)}
      onFocus={() => pause(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) pause(false)
      }}
    >
      <AlertDescription role="status">
        {variant === "result" ? <CheckCircle2 /> : <Check />}
        {error ? "복원하지 못했어요" : message}
      </AlertDescription>
      {onUndo && (
        <AlertAction>
          <Action
            variant="secondary"
            disabled={busy}
            onClick={async () => {
              set(true)
              try {
                await onUndo()
                onDismiss()
              } catch {
                fail(true)
              } finally {
                set(false)
              }
            }}
          >
            {busy ? "복원 중" : "되돌리기"}
          </Action>
        </AlertAction>
      )}
      <Action variant="icon" aria-label="알림 닫기" onClick={onDismiss}>
        <X />
      </Action>
    </Alert>
  )
}
