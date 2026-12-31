"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import styles from "./controls.module.css"
import { inside, useGesture, type Direction } from "./gesture"
import { cn } from "./utils"

const buttonVariants = cva(styles.button, {
  variants: {
    variant: {
      tool: styles.tool,
      short: styles.short,
      long: styles.long,
      fill: styles.action,
      weak: styles.action,
      link: styles.action,
    },
  },
  defaultVariants: { variant: "tool" },
})
type Status = "idle" | "saving" | "success" | "error"
function SaveIcon({
  status,
  direction,
}: {
  status: Status
  direction?: Direction
}) {
  const svg = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const
  if (status === "saving") {
    if (direction === "1")
      return (
        <svg {...svg} stroke="none" fill="currentColor" data-part="progress">
          {[4, 12, 20].map((x) => (
            <circle key={x} cx={x} cy="12" r="3" />
          ))}
        </svg>
      )
    return (
      <svg {...svg} data-part="progress">
        <path d="M12 3a9 9 0 1 1-9 9" />
      </svg>
    )
  }
  if (status === "success" && direction !== "3")
    return (
      <svg {...svg} data-part="check">
        <path pathLength="1" d="M4.5 12.5 9.5 17.5 19.5 6.5" />
      </svg>
    )
  if (status === "error")
    return (
      <svg {...svg} data-part="retry">
        <path d="M4 10a8.25 8.25 0 1 1 2 7.6M4 4.5V10h5.5" />
      </svg>
    )
  const filled = status === "success"
  return (
    <svg
      {...svg}
      fill={filled ? "currentColor" : "none"}
      data-part={filled ? "bookmark-filled" : "save"}
    >
      <path d="M5.5 20.5V5.75A2.75 2.75 0 0 1 8.25 3h7.5a2.75 2.75 0 0 1 2.75 2.75V20.5L12 16.25Z" />
    </svg>
  )
}

function Button({
  className,
  variant = "tool",
  asChild = false,
  direction,
  status = "idle",
  size = "lg",
  color = "primary",
  loading = false,
  disabled,
  children,
  onBlur,
  onClick,
  onKeyDown,
  onKeyUp,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    direction?: Direction
    status?: Status
    size?: "sm" | "md" | "lg" | "icon-sm" | "icon" | "icon-lg"
    color?: "primary" | "dark" | "success" | "danger" | "light"
    loading?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  const action = variant !== "tool" && variant !== "short" && variant !== "long"
  const iconOnly = size === "icon-sm" || size === "icon" || size === "icon-lg"
  const busy = loading || status === "saving"
  const blocked = disabled || busy || props["aria-disabled"] === true
  const gesture = useGesture<HTMLButtonElement>(blocked, direction)
  const [held, setHeld] = React.useState(false)
  const [impact, setImpact] = React.useState(false)
  const startTime = React.useRef(0)
  const releaseTimer = React.useRef<number | undefined>(undefined)
  const space = React.useRef(false)
  const ignoreSpace = React.useRef(false)
  const clear = React.useCallback(() => {
    window.clearTimeout(releaseTimer.current)
    setHeld(false)
    setImpact(false)
    if (space.current) ignoreSpace.current = true
    space.current = false
  }, [])
  const [settings, setSettings] = React.useState({ direction, disabled })
  if (settings.direction !== direction || settings.disabled !== disabled) {
    setSettings({ direction, disabled })
    setHeld(false)
    setImpact(false)
  }
  React.useLayoutEffect(() => {
    if (space.current) ignoreSpace.current = true
    space.current = false
    return () => window.clearTimeout(releaseTimer.current)
  }, [disabled, direction])
  function press() {
    window.clearTimeout(releaseTimer.current)
    setImpact(false)
    setHeld(true)
    startTime.current = performance.now()
  }
  function release(el: HTMLButtonElement) {
    setHeld(false)
    if (variant === "tool") return
    const ms = parseFloat(getComputedStyle(el).getPropertyValue("--press-ms"))
    const remaining = ms - (performance.now() - startTime.current)
    // Keep quick taps visible without delaying the native activation.
    if (remaining > 0) {
      setImpact(true)
      releaseTimer.current = window.setTimeout(
        () => setImpact(false),
        remaining
      )
    }
  }
  const iconStatus = impact && !iconOnly ? "idle" : loading ? "saving" : status
  const iconDirection = action ? "1" : direction
  const slot =
    asChild &&
    iconOnly &&
    React.isValidElement<{ children?: React.ReactNode }>(children)
      ? children
      : null
  const content = slot ? slot.props.children : children
  const statusIcon = (
    <span className={styles.icon} aria-hidden="true">
      <SaveIcon status={iconStatus} direction={iconDirection} />
    </span>
  )
  const label = (
    <span className={action ? styles.label : undefined}>{content}</span>
  )
  const face = (
    <span className={styles.face}>
      <span className={styles.content}>
        {iconOnly ? (
          iconStatus === "idle" ? (
            label
          ) : (
            statusIcon
          )
        ) : (
          <>
            {iconDirection !== "1" || iconStatus !== "idle" ? statusIcon : null}
            {label}
          </>
        )}
      </span>
    </span>
  )
  let rendered = variant === "tool" || asChild ? children : face
  if (iconOnly) {
    const iconContent =
      variant === "tool" ? (
        <span className={styles.iconFace} data-part="icon-face">
          {busy ? statusIcon : content}
        </span>
      ) : (
        face
      )
    rendered = slot
      ? React.cloneElement(slot, undefined, iconContent)
      : iconContent
  }
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-color={variant === "fill" || variant === "weak" ? color : undefined}
      data-size={action || iconOnly ? size : undefined}
      data-status={loading ? "saving" : status}
      data-pressed={(held && !blocked) || undefined}
      data-impact={impact || undefined}
      className={cn(buttonVariants({ variant, className }))}
      {...props}
      disabled={disabled}
      aria-busy={loading || (iconOnly && busy) || props["aria-busy"]}
      aria-disabled={blocked || undefined}
      onPointerDown={(event) => {
        if (blocked) {
          event.preventDefault()
          gesture.suppressNextClick(event.pointerId)
        } else if (gesture.start(event, clear)) press()
      }}
      onPointerMove={(event) => {
        if (!gesture.move(event)) return
        const over = inside(
          event.currentTarget.getBoundingClientRect(),
          event.clientX,
          event.clientY
        )
        if (over && !held) press()
        if (!over && held) setHeld(false)
      }}
      onPointerUp={(event) => {
        if (!gesture.finish(event)) return
        if (
          inside(
            event.currentTarget.getBoundingClientRect(),
            event.clientX,
            event.clientY
          )
        )
          release(event.currentTarget)
        else {
          clear()
          gesture.suppressNextClick(event.pointerId)
        }
      }}
      onPointerCancel={gesture.interrupt}
      onLostPointerCapture={gesture.interrupt}
      onBlur={(event) => {
        gesture.cancel()
        clear()
        onBlur?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (event.key === "Escape") {
          gesture.cancel()
          clear()
        }
        if (event.key !== "Enter" && event.key !== " ") return
        if (blocked || event.repeat) {
          if (blocked && event.key === " ") ignoreSpace.current = true
          event.preventDefault()
          return
        }
        space.current = event.key === " "
        ignoreSpace.current = false
        press()
        if (event.key === "Enter") release(event.currentTarget)
      }}
      onKeyUp={(event) => {
        if (event.key === " ") {
          if (ignoreSpace.current) event.preventDefault()
          if (space.current) release(event.currentTarget)
          space.current = false
        }
        onKeyUp?.(event)
      }}
      onClick={(event) => {
        gesture.blockClick(event)
        if (!event.defaultPrevented) onClick?.(event)
      }}
    >
      {rendered}
    </Comp>
  )
}
export { Button, buttonVariants }
