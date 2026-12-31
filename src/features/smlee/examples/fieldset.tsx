"use client"

import { useId, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Field, Label } from "@/features/smlee/components/fieldset"
import { TextInput } from "@/features/smlee/components/input"

export default function Example({ sample }: { sample: string }) {
  const [title, setTitle] = useState(""),
    [year, setYear] = useState(""),
    [submitted, setSubmitted] = useState(false)
  const id = useId(),
    single = sample !== "fieldset",
    error = sample === "error-message" || sample === "field-error" || submitted
  const valid = title.trim().length >= 3
  return (
    <form
      className="smlee-fieldset-form"
      onSubmit={(e) => {
        e.preventDefault()
        setSubmitted(true)
      }}
    >
      <Field
        legend={single ? "작품 제목" : "작품 등록"}
        required
        help={
          sample === "description"
            ? "전시에서 사용하는 이름을 세 글자 이상 적어 주세요."
            : undefined
        }
        error={
          error && !valid ? "제목을 세 글자 이상 입력해 주세요." : undefined
        }
      >
        <Label htmlFor={id}>
          전시 이름
          <TextInput
            id={id}

            value={title}
            aria-invalid={error && !valid}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Label>
      </Field>
      {!single && (
        <Field
          legend="제작 연도"
          error={
            submitted && !/^\d{4}$/.test(year)
              ? "연도를 네 자리로 적어 주세요."
              : undefined
          }
        >
          <Label>
            완성한 해
            <TextInput
              inputMode="numeric"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            />
          </Label>
        </Field>
      )}
      <ActionButton type="submit">등록 내용 확인</ActionButton>
      {submitted && valid && (single || /^\d{4}$/.test(year)) && (
        <output>
          {title} {year}년
        </output>
      )}
    </form>
  )
}
