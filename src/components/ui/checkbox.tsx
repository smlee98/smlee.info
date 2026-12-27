"use client"

import type { ComponentProps } from "react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Checkbox({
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
      data-lab-check=""
      className={cn(
        "peer inline-grid size-4 shrink-0 cursor-pointer place-items-center rounded-md border border-[var(--ui-control-edge,var(--input))] bg-[var(--ui-field,var(--card))] text-[color:var(--ui-mark-fg,var(--ui-action-fg,var(--primary-foreground)))] shadow-xs transition-[background-color,border-color,scale,box-shadow] duration-200 ease-out outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ui-focus,var(--ring))] active:scale-[.96] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[state=checked]:border-transparent data-[state=checked]:bg-[var(--ui-mark,var(--ui-action,var(--primary)))] data-[state=indeterminate]:border-transparent data-[state=indeterminate]:bg-[var(--ui-mark,var(--ui-action,var(--primary)))] motion-reduce:transition-none motion-reduce:active:scale-100",
        className
      )}
    >
      {asChild ? (
        children
      ) : (
        <CheckboxPrimitive.Indicator
          forceMount
          data-slot="checkbox-indicator"
          className="group data-[state=unchecked]:invisible"
        >
          {children ?? (
            <svg
              aria-hidden="true"
              viewBox="0 0 12 12"
              className="block size-3 fill-none stroke-current stroke-2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d="M2.3 6.2 4.7 8.5 9.8 3.4"
                pathLength="1"
                strokeDasharray="1"
                data-draw=""
              />
              <path
                d="M3 6h6"
                pathLength="1"
                strokeDasharray="1"
                className="transition-[stroke-dashoffset] duration-170 ease-out [stroke-dashoffset:1] group-data-[state=indeterminate]:[stroke-dashoffset:0] motion-reduce:transition-none"
              />
            </svg>
          )}
        </CheckboxPrimitive.Indicator>
      )}
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
