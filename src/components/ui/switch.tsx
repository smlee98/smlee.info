"use client"

import type { ComponentProps } from "react"
import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Switch({
  className,
  children,
  asChild,
  size = "default",
  ...props
}: ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default" | "lg"
}) {
  return (
    <SwitchPrimitive.Root
      {...props}
      asChild={asChild}
      data-slot="switch"
      data-lab-switch=""
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-xl bg-muted outline-none ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ui-focus,var(--ring))] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-1 aria-invalid:ring-destructive",
        className
      )}
    >
      {asChild ? (
        children
      ) : (
        <SwitchPrimitive.Thumb
          data-slot="switch-thumb"
          className="pointer-events-none absolute block"
        >
          {children}
        </SwitchPrimitive.Thumb>
      )}
    </SwitchPrimitive.Root>
  )
}

export { Switch }
