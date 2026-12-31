// Adapted from src/components/ui/native-select.tsx
import type { ComponentProps } from "react"

export function NativeSelect({
  className,
  children,
  ...props
}: ComponentProps<"select">) {
  return (
    <select data-slot="native-select" className={className} {...props}>
      {children}
    </select>
  )
}
export function NativeSelectOption(props: ComponentProps<"option">) {
  return <option {...props} />
}
