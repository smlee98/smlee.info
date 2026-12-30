"use client"

import { useId, useRef, useState } from "react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/sml/button"
import { Switch } from "@/components/sml/switch"

export function FieldExample() {
  const [enabled, setEnabled] = useState(true)
  return (
    <div className="grid w-full max-w-64 gap-3">
      <strong className="text-lg">
        {enabled ? "새 소식을 알려드려요." : "알림을 껐어요."}
      </strong>
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-2 text-[15px] font-medium pointer-coarse:min-h-11">
        알림 받기
        <Switch checked={enabled} onCheckedChange={setEnabled} />
      </label>
      <FieldSet disabled={!enabled} className="gap-0 border-t pt-1">
        <FieldLegend className="text-[13px] font-medium text-muted-foreground">
          알림 채널
        </FieldLegend>
        {["앱 알림", "이메일"].map((channel) => (
          <label
            key={channel}
            className="flex min-h-11 cursor-pointer items-center gap-2.5 px-1 text-[15px] has-disabled:cursor-not-allowed pointer-coarse:min-h-11"
          >
            <Checkbox disabled={!enabled} defaultChecked />
            {channel}
          </label>
        ))}
      </FieldSet>
    </div>
  )
}

export function DescriptionExample() {
  const [title, setTitle] = useState("디자인 시스템")
  const id = useId()
  return (
    <Field className="w-full max-w-64 gap-2">
      <FieldLabel htmlFor={id}>프로젝트 이름</FieldLabel>
      <Input
        className="h-12 text-[15px]"
        id={id}
        value={title}
        onChange={(e) => setTitle(e.currentTarget.value)}
        aria-describedby={id + "-hint"}
      />
      <FieldDescription
        className="ps-[calc(0.75rem+1px)] text-[13px] leading-5 text-pretty break-keep"
        id={id + "-hint"}
      >
        <span className="block text-[13px]">팀 목록에 표시되는 이름</span>
        <strong className="block truncate text-[16px] text-foreground">
          {title || "이름 없는 프로젝트"}
        </strong>
      </FieldDescription>
    </Field>
  )
}

export function ErrorExample() {
  const id = useId()
  const [invalid, setInvalid] = useState(true)
  function validate(name: string) {
    const graphemes = new Intl.Segmenter("ko", { granularity: "grapheme" })
    setInvalid(Array.from(graphemes.segment(name.trim())).length < 3)
  }
  return (
    <Field className="w-full max-w-64 gap-2">
      <FieldLabel htmlFor={id}>사용자 이름</FieldLabel>
      <Input
        className="h-12 text-[15px]"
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

export function LabelExample() {
  const [email, setEmail] = useState("")
  const id = useId()
  return (
    <div className="grid w-full max-w-64 gap-2">
      <span className="text-lg font-semibold">초대장 보내기</span>
      <Label
        htmlFor={id}
        className="w-fit cursor-text gap-1 text-[15px] leading-5 whitespace-nowrap"
      >
        이메일
        <span aria-hidden className="text-destructive">
          *
        </span>
      </Label>
      <Input
        className="h-12 text-[15px]"
        type="email"
        id={id}
        required
        placeholder="name@example.com"
        value={email}
        onChange={(e) => setEmail(e.currentTarget.value)}
      />
      <output className="text-[14px] text-muted-foreground">
        {email.split("@")[1]
          ? email.split("@")[1] + " 소속으로 초대해요."
          : "초대받을 팀원의 메일 주소예요."}
      </output>
    </div>
  )
}

export function EmailExample() {
  const address = useRef<HTMLInputElement>(null)
  const id = useId()
  const toastOptions = useToastOptions()
  const [failed, setFailed] = useState(true)
  return (
    <Field className="w-full max-w-64 gap-2">
      <FieldLabel htmlFor={id}>이메일</FieldLabel>
      <Input
        className="h-12 text-[15px]"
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
        aria-describedby={id + "-hint" + (failed ? " " + id + "-error" : "")}
      />
      <FieldDescription id={id + "-hint"} className="text-[13px]">
        초대장을 받을 이메일 주소예요.
      </FieldDescription>
      {failed && (
        <FieldError id={id + "-error"}>
          이메일 주소를 끝까지 입력해 주세요.
        </FieldError>
      )}
      <Button
        size="default"
        variant="secondary"
        className="min-h-11 justify-self-start"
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
