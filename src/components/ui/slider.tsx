"use client"

import type { ComponentProps } from "react"
import { Slider as Primitive } from "radix-ui"

import { cn } from "@/lib/utils"

export function Slider({
  className,
  value,
  defaultValue,
  min = 0,
  max = 100,
  labels,
  ...props
}: ComponentProps<typeof Primitive.Root> & { labels?: readonly string[] }) {
  const count = value?.length ?? defaultValue?.length ?? 1
  return (
    <Primitive.Root
      data-slot="slider"
      min={min}
      max={max}
      value={value}
      defaultValue={defaultValue ?? [min]}
      data-disabled={props.disabled ? "" : undefined}
      className={cn(
        "relative flex min-h-7 w-full touch-none items-center select-none data-[orientation=vertical]:h-32 data-[orientation=vertical]:w-7 data-[orientation=vertical]:flex-col data-[orientation=vertical]:justify-center data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <Primitive.Track
        data-slot="slider-track"
        className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
      >
        <Primitive.Range
          data-slot="slider-range"
          className="absolute h-full rounded-full bg-[var(--ui-action,var(--primary))] data-[orientation=vertical]:w-full"
        />
      </Primitive.Track>
      {Array.from({ length: count }, (_, i) => (
        <Primitive.Thumb
          key={i}
          aria-label={labels?.[i]}
          data-slot="slider-thumb"
          className="block size-4 cursor-grab rounded-full border border-input bg-[var(--ui-field,var(--card))] shadow-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ui-focus,var(--ring))] active:cursor-grabbing data-disabled:cursor-not-allowed"
        />
      ))}
    </Primitive.Root>
  )
}
