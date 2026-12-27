import type { ComponentProps } from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

export function NativeSelect({
  className,
  children,
  ...props
}: ComponentProps<"select">) {
  return (
    <span className="relative inline-flex max-w-full min-w-0">
      <select
        data-slot="native-select"
        className={cn(
          "h-10 max-w-full min-w-0 appearance-none truncate rounded-[var(--ui-radius-control)] border border-input/60 bg-[var(--ui-field,var(--card))] py-1 ps-3 pe-10 text-sm shadow-(--ui-shadow-field) outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))] disabled:opacity-50 pointer-coarse:h-11",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </span>
  )
}
export function NativeSelectOption(props: ComponentProps<"option">) {
  return <option {...props} />
}
export function NativeSelectOptGroup(props: ComponentProps<"optgroup">) {
  return <optgroup {...props} />
}
