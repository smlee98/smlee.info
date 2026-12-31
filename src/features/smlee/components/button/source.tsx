// Adapted from src/components/ui/button.tsx
"use client"

import * as React from "react"
import { useRef, useState } from "react"
import type { VariantProps } from "class-variance-authority"
import { ChevronDown, LoaderCircle } from "lucide-react"
import { Slot } from "radix-ui"

import { Button as BaseButton } from "@/features/smlee/primitives/button"
import type { buttonVariants } from "@/features/smlee/primitives/button"

import type { ButtonProps } from "./props"

import "./style.css"

function ButtonControl({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }) {
  const blocked = disabled || !!loading
  const shared = {
    "data-slot": "button",
    "data-variant": variant,
    "data-size": size,
    ...props,
    "aria-busy": loading || props["aria-busy"],
    className,
  }
  if (!asChild)
    return (
      <BaseButton variant={variant} size={size} {...shared} disabled={blocked}>
        {children}
      </BaseButton>
    )
  if (!blocked) return <Slot.Root {...shared}>{children}</Slot.Root>

  // Slot merges child handlers first. Block activation during capture, including keyboard clicks.
  const stop = (event: React.SyntheticEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }
  const child = React.Children.only(children) as React.ReactElement<
    React.ComponentProps<"a">
  >
  return (
    <Slot.Root
      {...shared}
      onClick={undefined}
      onClickCapture={stop}
      onAuxClickCapture={stop}
    >
      {React.cloneElement(child, {
        "aria-disabled": true,
        tabIndex: -1,
        ...(child.type === "a" ? { href: undefined, role: "link" } : {}),
        onClickCapture: stop,
        onClick: undefined,
      })}
    </Slot.Root>
  )
}

export { ButtonControl }

export function Button({
  label,
  onPress,
  disabled,
  icon,
  options,
  error,
}: ButtonProps) {
  const [busy, setBusy] = useState(false),
    [failure, setFailure] = useState(false),
    [open, setOpen] = useState(false)
  const pending = useRef(false),
    trigger = useRef<HTMLButtonElement>(null)
  const [armed, setArmed] = useState(false)
  async function press() {
    if (disabled || pending.current) return
    pending.current = true
    setFailure(false)
    try {
      const result = onPress()
      if (result) {
        setBusy(true)
        await result
      }
    } catch {
      setFailure(true)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return (
    <div className="smlee-button">
      <div
        className="smlee-button-actions"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            setOpen(false)
            trigger.current?.focus()
          }
        }}
      >
        <ButtonControl
          variant="plain"
          type="button"
          className="smlee-button-main"
          disabled={disabled}
          aria-busy={busy}
          aria-label={label}
          aria-disabled={busy || disabled}
          data-armed={armed}
          onPointerDown={(event) => {
            if (event.button === 0 && !busy) setArmed(true)
          }}
          onPointerLeave={() => setArmed(false)}
          onPointerUp={() => setArmed(false)}
          onPointerCancel={() => setArmed(false)}
          onBlur={() => setArmed(false)}
          onClick={press}
        >
          <span className="smlee-button-label">
            {icon}
            {label}
          </span>
          {busy && (
            <span className="smlee-button-waiting">
              <LoaderCircle size={19} aria-hidden />
              처리 중
            </span>
          )}
        </ButtonControl>
        {options?.length ? (
          <>
            <ButtonControl
              variant="plain"
              type="button"
              ref={trigger}
              aria-expanded={open}
              aria-label={label + " 옵션"}
              disabled={disabled || busy}
              onClick={() => setOpen(!open)}
            >
              <ChevronDown size={21} />
            </ButtonControl>
            {open && (
              <div className="smlee-button-options">
                {options.map((option) => (
                  <ButtonControl
                    variant="plain"
                    type="button"
                    key={option.label}
                    onClick={() => {
                      option.onSelect()
                      setOpen(false)
                      trigger.current?.focus()
                    }}
                  >
                    {option.label}
                  </ButtonControl>
                ))}
              </div>
            )}
          </>
        ) : null}
      </div>
      {(failure || error) && (
        <div role="alert" className="smlee-button-error">
          {error || "요청이 끝나지 않았어요. 다시 시도해 주세요."}
        </div>
      )}
    </div>
  )
}
