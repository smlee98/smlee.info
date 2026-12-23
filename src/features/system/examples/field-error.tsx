"use client"

import { useState } from "react"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function Example() {
  const [invalid, setInvalid] = useState(true)
  return (
    <Field className="max-w-64 gap-1.5">
      <FieldLabel htmlFor="username-field">사용자 이름</FieldLabel>
      <Input
        id="username-field"
        defaultValue="sm"
        aria-invalid={invalid}
        aria-describedby={invalid ? "username-error" : undefined}
        onChange={(e) => setInvalid(e.target.value.trim().length < 3)}
      />
      {invalid && (
        <FieldError id="username-error">세 글자 이상 입력해 주세요.</FieldError>
      )}
    </Field>
  )
}
