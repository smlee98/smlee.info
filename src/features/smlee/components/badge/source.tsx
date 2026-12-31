// Adapted from src/components/ui/badge.tsx
"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

import type { BadgeProps } from "./props"

import "./style.css"

const badgeVariants = cva("", {
  variants: {
    variant: {
      default: "",
      warning: "smlee-badge-warning",
      success: "smlee-badge-success",
    },
  },
  defaultVariants: { variant: "default" },
})

type BadgeControlProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }

function BadgeRoot({
  className,
  variant,
  asChild,
  ...props
}: BadgeControlProps) {
  const Comp = asChild ? Slot.Root : "span"
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { BadgeRoot }

export function Badge({
  value,
  label,
  tone = "neutral",
  limit = 99,
}: BadgeProps) {
  if (value === 0) return null
  return (
    <BadgeRoot
      variant={tone === "neutral" ? "default" : tone}
      className="smlee-badge"
      data-tone={tone}
      aria-label={label + " " + value}
    >
      {typeof value === "number" && value > limit ? limit + "+" : value}
    </BadgeRoot>
  )
}
