"use client"

import { useId } from "react"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function Example() {
  const id = useId()
  return (
    <Field className="max-w-64 gap-1.5">
      <FieldLabel htmlFor={id}>프로젝트 이름</FieldLabel>
      <Input
        id={id}
        defaultValue="디자인 시스템"
        aria-describedby={id + "-hint"}
      />
      <FieldDescription
        className="ps-[calc(0.75rem+1px)] text-[13px] leading-5 text-pretty break-keep"
        id={id + "-hint"}
      >
        팀원이 프로젝트를 찾을 때 이 이름을 봐요.
      </FieldDescription>
    </Field>
  )
}
