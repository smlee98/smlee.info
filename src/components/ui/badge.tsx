import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--ui-solid,var(--ui-action,var(--primary)))] text-[color:var(--ui-action-fg,var(--primary-foreground))]",
        secondary: "bg-foreground/7 text-foreground",
        outline: "border border-foreground/20",
        destructive: "bg-red-600 text-white",
        success: "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
        warning: "bg-amber-500/15 text-amber-900 dark:text-amber-300",
        info: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
        danger: "bg-red-500/10 text-red-700 dark:text-red-300",
      },
    },
    defaultVariants: { variant: "default" },
  }
)
type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }
export function Badge({ className, variant, asChild, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span"
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}
export function NotificationBadge({
  children,
  count,
  max = 99,
  placement = "top",
  variant = "destructive",
  className,
  ...props
}: Omit<BadgeProps, "asChild"> & {
  count?: number
  max?: number
  placement?: "top" | "bottom"
}) {
  return (
    <span className="relative inline-flex">
      {children}
      {count !== 0 && (
        <Badge
          variant={variant}
          className={cn(
            "absolute -end-1 ring-2 ring-background motion-reduce:transition-none",
            placement === "top" ? "-top-1" : "-bottom-1",
            count == null ? "size-2.5 p-0" : "h-4 min-w-4 px-1 text-[10px]",
            className
          )}
          {...props}
        >
          {count != null && (count > max ? max + "+" : count)}
        </Badge>
      )}
    </span>
  )
}
export { badgeVariants }
