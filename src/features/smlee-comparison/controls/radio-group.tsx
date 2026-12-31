"use client"

import * as React from "react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import styles from "./choice.module.css"
import { cn } from "./utils"

function RadioGroup({
  className,
  loop = true,
  orientation,
  onKeyDownCapture,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  function selectWithArrow(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDownCapture?.(event)
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.shiftKey
    )
      return
    const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight"
    const vertical = event.key === "ArrowUp" || event.key === "ArrowDown"
    if (
      (!horizontal && !vertical) ||
      (horizontal && orientation === "vertical") ||
      (vertical && orientation === "horizontal")
    )
      return

    // Select before keyup, even when the key is released before deferred focus.
    const group = event.currentTarget
    const items = Array.from(
      group.querySelectorAll<HTMLButtonElement>('button[role="radio"]:enabled')
    )
    const current = items.findIndex((item) => item === event.target)
    if (current < 0) return
    event.preventDefault()
    const reverse = horizontal && group.dir === "rtl"
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown"
    const next = current + (forward !== reverse ? 1 : -1)
    const target = items[loop ? (next + items.length) % items.length : next]
    if (!target || target === event.target) return
    target.focus()
    if (target.getAttribute("aria-checked") !== "true") target.click()
  }

  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={className}
      orientation={orientation}
      loop={loop}
      onKeyDownCapture={selectWithArrow}
      {...props}
    />
  )
}

function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(styles.control, styles.radio, className)}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        forceMount
        data-slot="radio-group-indicator"
        className={styles.mark}
        aria-hidden="true"
      >
        <span className={styles.dot} />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}

export { RadioGroup, RadioGroupItem }
