"use client"

import { useId } from "react"

import { Field, FieldDescription } from "@/components/ui/field"
import { FloatingField } from "@/components/ui/floating-field"

export default function Example() {
  const id = useId()
  return (
    <Field className="w-full max-w-64 gap-1.5">
      <FloatingField
        label="이메일"
        appearance="line"
        id={id}
        type="email"
        autoComplete="email"
        defaultValue="hello@example.com"
        aria-describedby={id + "-note"}
      />
      <FieldDescription id={id + "-note"}>
        초대장을 이 주소로 보내요.
      </FieldDescription>
    </Field>
  )
}
