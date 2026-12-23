"use client"

import { useId, useRef, type ComponentProps, type ReactNode } from "react"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"

type Props = Omit<ComponentProps<typeof Input>, "placeholder"> & {
  label: ReactNode
  appearance?: "box" | "line"
}

export function FloatingField({
  id,
  label,
  appearance = "box",
  variant = "default",
  className,
  ref,
  ...props
}: Props) {
  const fallback = useId()
  const fieldId = id ?? fallback
  const node = useRef<HTMLInputElement | null>(null)
  return (
    <div
      data-slot="floating-field"
      data-appearance={appearance}
      data-variant={variant}
      className={cn("relative w-full", className)}
    >
      <Input
        {...props}
        id={fieldId}
        ref={(el) => {
          node.current = el
          if (typeof ref === "function") return ref(el)
          if (ref) ref.current = el
        }}
        placeholder=" "
        data-slot="floating-field-input"
        className="block w-full border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
      />
      <label htmlFor={fieldId} data-slot="floating-field-label">
        {label}
      </label>
      <button
        type="button"
        aria-label="입력값 지우기"
        data-slot="floating-field-clear"
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => {
          const el = node.current
          if (!el || el.disabled || el.readOnly) return
          // Dispatch the same input event observed by controlled React handlers.
          Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            "value"
          )?.set?.call(el, "")
          el.dispatchEvent(new Event("input", { bubbles: true }))
          el.focus()
        }}
      >
        <X size={14} aria-hidden />
      </button>
    </div>
  )
}
