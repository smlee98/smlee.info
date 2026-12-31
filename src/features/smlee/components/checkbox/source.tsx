// Adapted from src/components/ui/checkbox.tsx
"use client"

import type { ComponentProps } from "react"
import { useId } from "react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

import type { CheckboxProps } from "./props"

import "./style.css"

function CheckboxControl({
  className,
  children,
  asChild,
  ...props
}: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      {...props}
      asChild={asChild}
      data-slot="checkbox"

      className={className}
    >
      {asChild ? (
        children
      ) : (
        <CheckboxPrimitive.Indicator forceMount data-slot="checkbox-indicator">
          {children ?? (
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}

              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d="M2.3 6.2 4.7 8.5 9.8 3.4"
                pathLength="1"
                strokeDasharray="1"
                data-state="checked"
              />
              <path
                d="M3 6h6"
                data-state="mixed"
                pathLength="1"
                strokeDasharray="1"
              />
            </svg>
          )}
        </CheckboxPrimitive.Indicator>
      )}
    </CheckboxPrimitive.Root>
  )
}

export { CheckboxControl }

export function Checkbox({
  checked,
  mixed,
  onChange,
  label,
  disabled,
  completed,
  description,
  requirement,
}: CheckboxProps) {
  const id = useId()
  return (
    <label className="smlee-checkbox">
      <CheckboxControl
        className="smlee-checkbox-box"
        checked={mixed ? "indeterminate" : checked}
        disabled={disabled}
        aria-describedby={description ? id : undefined}
        onCheckedChange={(next) => onChange(next === true)}
      />
      <span>
        {requirement && (
          <span
            className="smlee-checkbox-requirement"
            data-required={requirement === "required"}
          >
            {requirement === "required" ? "필수" : "선택"}
          </span>
        )}
        <span
          className={completed && checked ? "smlee-checkbox-done" : undefined}
        >
          {label}
        </span>
        {description && <small id={id}>{description}</small>}
      </span>
    </label>
  )
}
