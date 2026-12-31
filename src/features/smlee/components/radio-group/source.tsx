// Adapted from src/components/ui/radio-group.tsx
"use client"

import type { ComponentProps } from "react"
import { RadioGroup as Primitive } from "radix-ui"

import type { RadioGroupProps } from "./props"

import "./style.css"

export function RadioGroupRoot({
  className,
  ...props
}: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root data-slot="radio-group" className={className} {...props} />
  )
}
export function RadioGroupItem({
  className,
  ...props
}: ComponentProps<typeof Primitive.Item>) {
  return (
    <Primitive.Item
      {...props}
      data-slot="radio-group-item"
      className={className}
    >
      <Primitive.Indicator forceMount data-slot="radio-indicator" />
    </Primitive.Item>
  )
}

export function RadioGroup({
  label,
  value,
  options,
  onChange,
  layout = "default",
  hideLabel,
}: RadioGroupProps) {
  return (
    <fieldset className="smlee-radio-group" data-layout={layout}>
      <legend hidden={hideLabel}>{label}</legend>
      <RadioGroupRoot aria-label={label} value={value} onValueChange={onChange}>
        {options.map((o) => (
          <label key={o.id}>
            <RadioGroupItem
              className="smlee-radio-group-mark"
              disabled={o.disabled}
              aria-label={o.note ? o.label + " · " + o.note : o.label}
              value={o.id}
            />
            <span>
              <span>{o.label}</span>
              {o.note && <small>{o.note}</small>}
            </span>
          </label>
        ))}
      </RadioGroupRoot>
    </fieldset>
  )
}
