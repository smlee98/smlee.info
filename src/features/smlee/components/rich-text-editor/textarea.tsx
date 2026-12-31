// Adapted from src/components/ui/textarea.tsx
import type * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn(className)} {...props} />
}

export { Textarea }
