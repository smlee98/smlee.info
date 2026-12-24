"use client"

import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function Example() {
  const address = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<"invalid" | "editing" | "verified">(
    "invalid"
  )
  const failed = state === "invalid"
  return (
    <Field className="max-w-64 gap-1.5">
      <FieldLabel htmlFor="invalid-address">이메일</FieldLabel>
      <Input
        id="invalid-address"
        type="email"
        ref={address}
        required
        defaultValue="hello@"
        onChange={() => setState("editing")}
        aria-invalid={failed}
        aria-describedby={failed ? "invalid-address-error" : undefined}
      />
      {failed ? (
        <FieldError id="invalid-address-error">
          이메일 주소를 끝까지 입력해 주세요.
        </FieldError>
      ) : state === "editing" ? (
        <p className="text-xs text-muted-foreground">
          확인할 이메일 주소를 입력해 주세요.
        </p>
      ) : (
        <p role="status" className="text-xs text-muted-foreground">
          이메일 주소를 확인했어요.
        </p>
      )}
      <Button
        size="sm"
        variant="secondary"
        className="justify-self-start"
        onClick={() => {
          const input = address.current
          if (!input?.value || !input.checkValidity()) {
            input?.focus()
            setState("invalid")
            return
          }
          setState("verified")
        }}
      >
        다시 확인
      </Button>
    </Field>
  )
}
