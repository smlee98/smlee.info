"use client"

import { Children } from "react"
import { Avatar as Primitive } from "radix-ui"

import { cn } from "@/lib/utils"

export function Avatar({
  size = "default",
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Root> & {
  size?: "sm" | "default" | "lg"
}) {
  return (
    <Primitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        "relative inline-flex size-10 shrink-0 overflow-hidden rounded-full align-middle text-sm font-medium select-none data-[size=lg]:size-14 data-[size=lg]:text-lg data-[size=sm]:size-7 data-[size=sm]:text-xs",
        className
      )}
      {...props}
    />
  )
}
export function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Fallback>) {
  return (
    <Primitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "grid size-full place-items-center bg-secondary text-secondary-foreground",
        className
      )}
      {...props}
    />
  )
}
export function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Image>) {
  return (
    <Primitive.Image
      data-slot="avatar-image"
      className={cn("size-full object-cover", className)}
      {...props}
    />
  )
}
export function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-group-count"
      className={cn(
        "grid size-10 place-items-center rounded-full bg-muted text-xs font-medium tabular-nums",
        className
      )}
      {...props}
    />
  )
}
export function AvatarGroup({
  className,
  children,
  max,
  ...props
}: React.ComponentProps<"div"> & { max?: number }) {
  const items = Children.toArray(children)
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "isolate flex items-center -space-x-2.5 *:ring-2 *:ring-background",
        className
      )}
      {...props}
    >
      {items.slice(0, max)}
      {max != null && items.length > max && (
        <AvatarGroupCount aria-label={"외 " + (items.length - max) + "명"}>
          +{items.length - max}
        </AvatarGroupCount>
      )}
    </div>
  )
}
