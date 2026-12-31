// Adapted from src/components/ui/kbd.tsx
import { cn } from "@/lib/utils"

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd data-slot="kbd" className={cn("smlee-key", className)} {...props} />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("smlee-key-group", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
