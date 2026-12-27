"use client"

import { useId, useState } from "react"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function Example() {
  const id = useId()
  const [invalid, setInvalid] = useState(true)
  function validate(name: string) {
    const graphemes = new Intl.Segmenter("ko", { granularity: "grapheme" })
    setInvalid(Array.from(graphemes.segment(name.trim())).length < 3)
  }
  return (
    <Field className="max-w-64 gap-1.5">
      <FieldLabel htmlFor={id}>사용자 이름</FieldLabel>
      <Input
        id={id}
        defaultValue="sm"
        aria-invalid={invalid}
        aria-describedby={invalid ? id + "-error" : undefined}
        onChange={(e) => {
          if (!(e.nativeEvent as InputEvent).isComposing)
            validate(e.currentTarget.value)
        }}
        onCompositionEnd={(e) => validate(e.currentTarget.value)}
      />
      {invalid && (
        <FieldError id={id + "-error"}>세 글자 이상 입력해 주세요.</FieldError>
      )}
    </Field>
  )
}
