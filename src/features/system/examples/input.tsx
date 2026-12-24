import { FloatingField } from "@/components/ui/floating-field"

export default function Example({
  variant = "default",
  invalid = false,
  readOnly = false,
  disabled = false,
  size = "default",
  clearable = true,
}: {
  variant?: "default" | "secondary"
  invalid?: boolean
  readOnly?: boolean
  disabled?: boolean
  size?: "default" | "sm" | "lg"
  clearable?: boolean
} = {}) {
  return (
    <div className="grid w-full max-w-64 gap-3">
      <FloatingField
        label="이름"
        disabled={disabled}
        className={[
          size === "sm" ? "h-11!" : size === "lg" ? "h-14!" : "",
          clearable ? "" : "[&>button]:hidden!",
        ].join(" ")}
        variant={variant}
        aria-invalid={invalid}
        readOnly={readOnly}
        autoComplete="name"
        defaultValue="이수현"
      />
    </div>
  )
}
