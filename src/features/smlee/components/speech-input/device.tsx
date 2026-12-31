// Adapted from src/components/ui/native-select.tsx
"use client"

import type { ComponentProps } from "react"
import { ChevronDown } from "lucide-react"

export function NativeSelect({
  className,
  children,
  ...props
}: ComponentProps<"select">) {
  return (
    <span className="smlee-speech-input-device">
      <select data-slot="native-select" className={className} {...props}>
        {children}
      </select>
      <ChevronDown aria-hidden />
    </span>
  )
}
export function NativeSelectOption(props: ComponentProps<"option">) {
  return <option {...props} />
}
