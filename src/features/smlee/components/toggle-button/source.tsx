// Adapted from src/components/ui/toggle.tsx
"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "radix-ui"

import type { ToggleProps } from "./props"

import "./style.css"

function ToggleControl({
  className,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root>) {
  return (
    <TogglePrimitive.Root data-slot="toggle" className={className} {...props} />
  )
}

export { ToggleControl }

export function Toggle({
  label,
  pressed,
  onChange,
  disabled,
  icon,
}: ToggleProps) {
  return (
    <ToggleControl
      type="button"
      pressed={pressed}
      disabled={disabled}
      onPressedChange={onChange}
      className="smlee-toggle-button"
    >
      {icon && <span className="smlee-toggle-button-symbol">{icon}</span>}
      <span>{label}</span>
    </ToggleControl>
  )
}
