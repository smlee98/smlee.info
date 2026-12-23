import { FloatingField } from "@/components/ui/floating-field"

export default function Example({
  variant = "default",
  invalid = false,
  readOnly = false,
}: {
  variant?: "default" | "secondary"
  invalid?: boolean
  readOnly?: boolean
} = {}) {
  return (
    <div className="grid w-full max-w-64 gap-3">
      <FloatingField
        label="이름"
        variant={variant}
        aria-invalid={invalid}
        readOnly={readOnly}
        autoComplete="name"
        defaultValue="이수현"
      />
    </div>
  )
}
