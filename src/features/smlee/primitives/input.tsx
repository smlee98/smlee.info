// Adapted from src/components/ui/input.tsx
import * as React from "react"

import { cn } from "@/lib/utils"

function Input({
  className,
  type,
  variant = "default",
  ...props
}: React.ComponentProps<"input"> & {
  variant?: "default" | "secondary" | "plain"
}) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        variant !== "plain" && "smlee-input",
        variant === "secondary" && "smlee-input-muted",
        className
      )}
      {...props}
    />
  )
}

export { Input }
