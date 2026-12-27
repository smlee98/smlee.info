"use client"

import type { ComponentProps } from "react"
import { RadioGroup as Primitive } from "radix-ui"

import { cn } from "@/lib/utils"

export function RadioGroup({
  className,
  ...props
}: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      data-slot="radio-group"
      className={cn("grid gap-2.5", className)}
      {...props}
    />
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
      className={cn(
        "group relative grid size-4 shrink-0 cursor-pointer place-items-center rounded-full border border-[var(--ui-control-edge,var(--input))] bg-[var(--ui-field,var(--card))] shadow-xs transition-[background-color,border-color] duration-200 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ui-focus,var(--ring))] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[state=checked]:border-transparent data-[state=checked]:bg-[var(--ui-mark,var(--ui-action,var(--primary)))] motion-reduce:transition-none",
        className
      )}
    >
      <Primitive.Indicator
        forceMount
        className="block size-1.5 scale-50 rounded-full bg-[var(--ui-mark-fg,var(--ui-action-fg,var(--primary-foreground)))] opacity-0 transition-[scale,opacity] duration-180 group-data-[state=checked]:scale-100 group-data-[state=checked]:opacity-100 motion-reduce:transition-none"
      />
    </Primitive.Item>
  )
}
