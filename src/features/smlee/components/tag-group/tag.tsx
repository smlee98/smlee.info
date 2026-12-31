// Adapted from src/components/ui/tag.tsx
import type * as React from "react"

import { cn } from "@/lib/utils"

function Tag({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="tag" className={cn(className)} {...props} />
}

export { Tag }
