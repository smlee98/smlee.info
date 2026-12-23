"use client"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function Example() {
  return (
    <Field className="max-w-64 gap-1.5">
      <FieldLabel htmlFor="project-name">프로젝트 이름</FieldLabel>
      <Input
        id="project-name"
        defaultValue="디자인 시스템"
        aria-describedby="desc-note"
      />
      <FieldDescription id="desc-note">
        팀원이 프로젝트를 찾을 때 이 이름을 봐요.
      </FieldDescription>
    </Field>
  )
}
