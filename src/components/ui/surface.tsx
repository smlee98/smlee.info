import { cn } from "@/lib/utils"

export function Surface({
  level = "default",
  className,
  ...props
}: React.ComponentProps<"div"> & {
  level?: "default" | "secondary" | "tertiary"
}) {
  return (
    <div
      data-slot="surface"
      data-level={level}
      className={cn(
        "rounded-[var(--ui-radius-surface)] p-4 text-sm",
        {
          default: "bg-card text-card-foreground shadow-(--ui-shadow-card)",
          secondary: "bg-foreground/5 text-foreground",
          tertiary:
            "bg-foreground/8 text-foreground ring-1 ring-foreground/5 ring-inset",
        }[level],
        className
      )}
      {...props}
    />
  )
}
