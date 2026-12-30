"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Copy } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Field, FieldDescription } from "@/components/ui/field"
import { FloatingField } from "@/components/ui/floating-field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Textarea } from "@/components/ui/textarea"

export function InputExample({
  variant = "default",
  invalid = false,
  readOnly = false,
  disabled = false,
  size = "default",
  clearable = true,
}: {
  variant?: "default" | "secondary"
  invalid?: boolean
  readOnly?: boolean
  disabled?: boolean
  size?: "default" | "sm" | "lg"
  clearable?: boolean
} = {}) {
  const [name, setName] = useState("이수현")
  return (
    <div className="grid w-full max-w-64 gap-3">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-(--ui-action,var(--primary))/15 font-semibold">
          {name.trim().slice(0, 1) || "?"}
        </span>
        <span className="truncate text-[15px]">
          {name.trim() ? name.trim() + "님의 프로필" : "이름을 입력해 주세요."}
        </span>
      </div>
      <FloatingField
        label="이름"
        disabled={disabled}
        className={[
          size === "sm" ? "h-11!" : size === "lg" ? "h-14!" : "",
          clearable
            ? "[&>button]:end-1! [&>button]:size-11! [&>input]:pe-13!"
            : "[&>button]:hidden!",
        ].join(" ")}
        variant={variant}
        aria-invalid={invalid}
        readOnly={readOnly}
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.currentTarget.value)}
      />
    </div>
  )
}

export function PathExample() {
  const [path, edit] = useState("projects")
  const id = useId()
  const toastOptions = useToastOptions()
  const [failed, setFailed] = useState(false)
  const request = useRef<symbol | null>(null)
  useEffect(
    () => () => {
      request.current = null
    },
    []
  )
  return (
    <div className="relative w-full max-w-64">
      <div className="mb-2 truncate text-[15px] font-semibold">
        {path ? "/" + path : "홈"}
      </div>
      <InputGroup className="h-12 [&_input]:text-[15px]">
        <InputGroupInput
          aria-label="주소 경로"
          aria-describedby={failed ? id : undefined}
          value={path}
          onChange={(event) => {
            const value = event.target.value
            // A pasted link and a path share the same non-editable origin.
            edit(
              value.replace(
                /^(?:(?:https?:\/\/)?(?:www\.)?smlee\.info(?:\/|$)|\/)+/i,
                ""
              )
            )
            request.current = null
            setFailed(false)
          }}
        />
        <InputGroupAddon>smlee.info/</InputGroupAddon>
        <InputGroupAddon
          align="inline-end"
          className="ps-1.5 has-[>button]:mr-0"
        >
          <InputGroupButton
            size="icon-sm"
            className="size-11"
            aria-label="주소 복사"
            onClick={async () => {
              if (request.current) return
              const task = Symbol()
              request.current = task
              try {
                await navigator.clipboard.writeText(
                  "https://smlee.info/" + path
                )
                if (request.current !== task) return
                setFailed(false)
                toast.success("주소를 복사했어요.", toastOptions())
              } catch {
                if (request.current === task) setFailed(true)
              } finally {
                if (request.current === task) request.current = null
              }
            }}
          >
            <Copy />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {failed && (
        <span
          id={id}
          className="absolute top-full mt-2 text-xs text-muted-foreground"
          role="status"
        >
          주소를 직접 복사해 주세요.
        </span>
      )}
    </div>
  )
}

export function LineExample() {
  const id = useId()
  const [address, setAddress] = useState("hello@example.com")
  return (
    <Field className="w-full max-w-64 gap-1.5">
      <FloatingField
        label="이메일"
        appearance="line"
        id={id}
        type="email"
        autoComplete="email"
        value={address}
        onChange={(event) => setAddress(event.currentTarget.value)}
        aria-describedby={id + "-note"}
      />
      <FieldDescription id={id + "-note"}>
        {address ? (
          <>
            받는 사람{" "}
            <strong className="wrap-anywhere text-foreground">{address}</strong>
          </>
        ) : (
          "초대장을 받을 주소를 입력해 주세요."
        )}
      </FieldDescription>
    </Field>
  )
}

const segments = new Intl.Segmenter("ko", { granularity: "grapheme" })
function limit(text: string, max: number) {
  let count = 0
  for (const { index } of segments.segment(text)) {
    if (count === max) return { text: text.slice(0, index), count }
    count++
  }
  return { text, count }
}

export function AreaExample({
  rows = 2,
  maxLength = 120,
  disabled = false,
}: { rows?: 2 | 3 | 4; maxLength?: 120 | 60 | 240; disabled?: boolean } = {}) {
  const [value, setValue] = useState("")
  const [composing, setComposing] = useState(false)
  const id = useId()
  const content = limit(value, maxLength)
  function commit(field: HTMLTextAreaElement) {
    const { value, selectionEnd } = field
    if (limit(value, maxLength).text === value) {
      setValue(value)
      return
    }
    // Only trim the insertion. A paste at the caret must not erase later text.
    const suffix = limit(value.slice(selectionEnd), maxLength)
    const prefix = limit(
      value.slice(0, selectionEnd),
      maxLength - suffix.count
    ).text
    const next = prefix + suffix.text
    field.value = next
    field.setSelectionRange(prefix.length, prefix.length)
    setValue(next)
  }
  return (
    <label className="grid w-full max-w-64 gap-2 text-[15px]">
      짧은 소개
      <Textarea
        value={composing ? value : content.text}
        disabled={disabled}
        aria-label="짧은 소개"
        aria-describedby={id}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={(event) => {
          setComposing(false)
          commit(event.currentTarget)
        }}
        onChange={(event) => {
          if ((event.nativeEvent as InputEvent).isComposing)
            setValue(event.currentTarget.value)
          else commit(event.currentTarget)
        }}
        placeholder="팀원에게 전할 메모를 남겨 보세요."
        rows={rows}
        className="[field-sizing:content] max-h-44 resize-none overflow-y-auto overscroll-contain text-[15px]/6"
        style={{ minHeight: rows * 1.5 + 1.5 + "rem" }}
      />
      <span
        id={id}
        className="text-right text-xs text-muted-foreground tabular-nums"
      >
        {content.count}/{maxLength}
        <span className="sr-only">자</span>
      </span>
    </label>
  )
}
