"use client"

import { useId, useRef, useState } from "react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function Example() {
  const address = useRef<HTMLInputElement>(null)
  const id = useId()
  const toastOptions = useToastOptions()
  const [failed, setFailed] = useState(true)
  return (
    <Field className="max-w-64 gap-1.5">
      <FieldLabel htmlFor={id}>이메일</FieldLabel>
      <Input
        id={id}
        type="email"
        ref={address}
        required
        defaultValue="hello@"
        onChange={(event) => {
          if (!(event.nativeEvent as InputEvent).isComposing)
            setFailed(!event.currentTarget.validity.valid)
        }}
        onCompositionEnd={(event) =>
          setFailed(!event.currentTarget.validity.valid)
        }
        aria-invalid={failed}
        aria-describedby={failed ? id + "-error" : undefined}
      />
      {failed ? (
        <FieldError id={id + "-error"}>
          이메일 주소를 끝까지 입력해 주세요.
        </FieldError>
      ) : (
        <p className="text-xs text-muted-foreground">
          이메일 주소는 이름과 도메인을 포함해야 해요.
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
            setFailed(true)
            return
          }
          setFailed(false)
          toast.success("이메일 주소를 확인했어요.", toastOptions())
        }}
      >
        다시 확인
      </Button>
    </Field>
  )
}
