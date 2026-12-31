// Adapted from src/components/ui/native-select.tsx
import type { ComponentProps } from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

export function NativeSelect({
  className,
  children,
  plain,
  ...props
}: ComponentProps<"select"> & { plain?: boolean }) {
  if (plain)
    return (
      <select data-slot="native-select" className={className} {...props}>
        {children}
      </select>
    )
  return (
    <span className="smlee-native-select">
      <select
        data-slot="native-select"
        className={cn("smlee-input", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden className="smlee-select-chevron" />
    </span>
  )
}
export function NativeSelectOption(props: ComponentProps<"option">) {
  return <option {...props} />
}
export function NativeSelectOptGroup(props: ComponentProps<"optgroup">) {
  return <optgroup {...props} />
}
