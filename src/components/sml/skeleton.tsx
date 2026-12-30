import { cn } from "@/lib/utils"

export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      data-sml-skeleton=""
      className={cn(
        "rounded-[10px] bg-foreground/8 [--lab-skeleton-repetitions:1]",
        className
      )}
      {...props}
    />
  )
}
