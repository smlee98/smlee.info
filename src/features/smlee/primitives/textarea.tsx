// Adapted from src/components/ui/textarea.tsx
import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({
  className,
  variant,
  ...props
}: React.ComponentProps<"textarea"> & { variant?: "plain" | "default" }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(variant !== "plain" && "smlee-input", className)}
      {...props}
    />
  )
}

export { Textarea }
