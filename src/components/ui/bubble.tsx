// Adapted from shadcn/ui's radix-nova Bubble registry component.
import type { ComponentProps } from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const variants = {
  default:
    "*:data-[slot=bubble-content]:bg-primary *:data-[slot=bubble-content]:text-primary-foreground",
  outline:
    "*:data-[slot=bubble-content]:border-border *:data-[slot=bubble-content]:bg-background",
}

function Bubble({
  variant = "default",
  className,
  ...props
}: ComponentProps<"div"> & { variant?: keyof typeof variants }) {
  return (
    <div
      data-slot="bubble"
      data-variant={variant}
      className={cn(
        "flex w-fit max-w-[80%] min-w-0 flex-col group-data-[align=end]/message:self-end",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

function BubbleContent({
  asChild = false,
  className,
  ...props
}: ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"

  return (
    <Comp
      data-slot="bubble-content"
      className={cn(
        "w-fit max-w-full min-w-0 rounded-xl border border-transparent px-3 py-2 text-sm leading-relaxed wrap-break-word",
        className
      )}
      {...props}
    />
  )
}

export { Bubble, BubbleContent }
