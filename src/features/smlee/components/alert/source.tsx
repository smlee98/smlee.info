// Adapted from src/components/ui/alert.tsx
"use client"

import * as React from "react"
import { useState } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { CircleAlert, Info, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { ActionButton as Action } from "@/features/smlee/components/button"

import type { AlertProps } from "./props"

import "./style.css"

const alertVariants = cva("", {
  variants: {
    variant: {
      default: "",
      info: "smlee-alert-info",
      warning: "smlee-alert-warning",
      destructive: "smlee-alert-error",
    },
  },
  defaultVariants: { variant: "default" },
})

function AlertRoot({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-title" className={className} {...props} />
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

export { AlertRoot, AlertTitle, AlertAction, AlertDescription }

export function Alert({ tone, title, detail, onRetry }: AlertProps) {
  const [pending, set] = useState(false),
    [failed, fail] = useState(false)
  const Icon = { info: Info, warning: TriangleAlert, error: CircleAlert }[tone]
  return (
    <AlertRoot
      variant={tone === "error" ? "destructive" : tone}
      className="smlee-alert"
      data-tone={tone}
      role={tone === "error" ? "alert" : "status"}
    >
      <Icon size={21} />
      <div>
        <AlertTitle>
          <strong>{title}</strong>
        </AlertTitle>
        <AlertDescription>
          {failed ? "연결을 확인하고 다시 시도해 주세요." : detail}
        </AlertDescription>
      </div>
      {onRetry && (
        <AlertAction>
          <Action
            variant="secondary"
            disabled={pending}
            onClick={async () => {
              set(true)
              try {
                await onRetry()
                fail(false)
              } catch {
                fail(true)
              } finally {
                set(false)
              }
            }}
          >
            {pending ? "연결 중" : "다시 시도"}
          </Action>
        </AlertAction>
      )}
    </AlertRoot>
  )
}
