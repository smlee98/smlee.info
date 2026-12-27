"use client"

import { Toolbar as Primitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { toggleVariants } from "@/components/ui/toggle"

export function Toolbar({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      data-slot="toolbar"
      className={cn(
        "flex w-fit items-center gap-1 rounded-full bg-card p-1 shadow-xs data-vertical:flex-col",
        className
      )}
      {...props}
    />
  )
}
export function ToolbarButton({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Button>) {
  return (
    <Primitive.Button
      data-slot="toolbar-button"
      className={cn(
        toggleVariants({ size: "sm" }),
        "bg-transparent",
        className
      )}
      {...props}
    />
  )
}
export function ToolbarToggleItem({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.ToggleItem>) {
  return (
    <Primitive.ToggleItem
      data-slot="toolbar-toggle-item"
      className={cn(
        toggleVariants({ size: "sm" }),
        "bg-transparent focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-card pointer-coarse:h-9 pointer-coarse:min-w-9",
        className
      )}
      {...props}
    />
  )
}
export function ToolbarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Separator>) {
  return (
    <Primitive.Separator
      data-slot="toolbar-separator"
      className={cn(
        "m-1 bg-border data-horizontal:h-px data-horizontal:w-4 data-vertical:h-4 data-vertical:w-px",
        className
      )}
      {...props}
    />
  )
}
export const ToolbarToggleGroup = Primitive.ToggleGroup
export const ToolbarLink = Primitive.Link
