import * as React from "react"

import { cn } from "@/lib/utils"

function Input({
  className,
  type,
  variant = "default",
  ...props
}: React.ComponentProps<"input"> & {
  variant?: "default" | "secondary"
}) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-(--ui-size-control) w-full min-w-0 rounded-[var(--ui-radius-control)] border px-3 py-2 text-base leading-5 text-foreground transition-[background-color,border-color,box-shadow] duration-(--ui-enter) outline-none file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground read-only:cursor-default focus-visible:border-[var(--ui-focus,var(--ring))] focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))]/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/30 motion-reduce:transition-none md:text-sm",
        variant === "secondary"
          ? "border-transparent bg-muted"
          : "border-input/60 bg-[var(--ui-field,var(--card))]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
