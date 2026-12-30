"use client"

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { Ellipsis, KeyRound, Mail, Plus } from "lucide-react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { InputOTP } from "@/components/ui/input-otp"

export type Contact = { email: string; primary: boolean }
const initial: Contact[] = [
  { email: "seoa@example.com", primary: true },
  { email: "seoa.work@example.com", primary: false },
]

export default function Example({
  onChange,
}: { onChange?: (contacts: Contact[]) => void } = {}) {
  const id = useId()
  const [contacts, setContacts] = useState(initial)
  const [step, setStep] = useState<"closed" | "email" | "code">("closed")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [removing, setRemoving] = useState("")
  const add = useRef<HTMLButtonElement>(null)
  const address = useRef<HTMLInputElement>(null)
  const otp = useRef<HTMLInputElement>(null)
  const triggers = useRef(new Map<string, HTMLButtonElement>())
  const returnFocus = useRef<HTMLButtonElement | null>(null)

  useLayoutEffect(() => {
    if (step === "email") address.current?.focus()
    if (step === "code") otp.current?.focus()
  }, [step])

  function update(next: Contact[], message: string) {
    setContacts(next)
    onChange?.(next)
    toast.success(message)
  }

  function closeForm() {
    setStep("closed")
    setError("")
    setCode("")
    requestAnimationFrame(() => add.current?.focus())
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    if (step === "email") {
      const normalized = email.trim().toLowerCase()
      if (!normalized || !address.current?.validity.valid) {
        setError("이메일 주소를 확인해 주세요.")
        address.current?.focus()
      } else if (contacts.some((contact) => contact.email === normalized)) {
        setError("이미 등록된 이메일이에요.")
        address.current?.focus()
      } else {
        setEmail(normalized)
        setStep("code")
      }
    } else if (code !== "483291") {
      setError("인증 코드가 일치하지 않아요.")
      otp.current?.focus()
    } else {
      update([...contacts, { email, primary: false }], "이메일을 추가했어요.")
      closeForm()
    }
  }

  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="contacts"
      className="mx-auto w-full max-w-[40rem] min-w-0 py-4 [&_button]:min-h-11 [&_form]:min-w-0 [&_form]:flex-wrap [&_form>div]:min-w-0 [&_form>div]:flex-wrap [&_input]:min-h-11 [&_li]:flex-wrap [&_li]:gap-2 [&_li]:py-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4">
        <div>
          <h2
            id={id + "-title"}
            className="text-base/5 font-semibold tracking-tight break-keep"
          >
            연락처 관리
          </h2>
          <p className="mt-1 text-sm break-keep text-muted-foreground">
            새 이메일을 확인하고 기본 연락처를 정해요.
          </p>
        </div>
        {step === "closed" && (
          <Button
            type="button"
            ref={add}
            size="sm"
            variant="outline"
            aria-expanded={false}
            onClick={() => {
              setEmail("")
              setStep("email")
            }}
          >
            <Plus aria-hidden />
            이메일 추가
          </Button>
        )}
      </div>
      <div
        className={
          step === "closed"
            ? "mt-3"
            : "mt-3 grid min-w-0 grid-cols-1 gap-4 @min-[40rem]:grid-cols-[1.05fr_1fr] @min-[40rem]:items-start"
        }
      >
        <p className="mb-2 text-sm font-medium text-primary">
          기본 주소로 소식을 받아요.
        </p>
        <ul
          aria-label="연락처 목록"
          className="min-w-0 divide-y divide-border/65"
        >
          {contacts.map((contact) => (
            <li
              key={contact.email}
              className="flex min-w-0 items-center gap-2 py-3"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground @max-[24rem]:hidden">
                <Mail className="size-4" aria-hidden />
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1.5">
                <span className="min-w-0 text-[15px] font-medium wrap-anywhere">
                  {contact.email}
                </span>
                {contact.primary && <Badge variant="secondary">기본</Badge>}
              </div>
              {!contact.primary && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label={contact.email + " 관리"}
                      ref={(button) => {
                        if (button) triggers.current.set(contact.email, button)
                        else triggers.current.delete(contact.email)
                      }}
                    >
                      <Ellipsis aria-hidden />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onSelect={() => {
                        update(
                          contacts.map((item) => ({
                            ...item,
                            primary: item.email === contact.email,
                          })),
                          "기본 이메일을 바꿨어요."
                        )
                        requestAnimationFrame(() => add.current?.focus())
                      }}
                    >
                      기본 이메일로 지정
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => {
                        returnFocus.current =
                          triggers.current.get(contact.email) ?? null
                        setRemoving(contact.email)
                      }}
                    >
                      이메일 삭제
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </li>
          ))}
        </ul>
        {step !== "closed" && (
          <form
            onSubmit={submit}
            noValidate
            className="grid min-w-0 grid-cols-1 gap-3 rounded-2xl border border-border/70 bg-muted/35 p-3.5"
          >
            {step === "email" ? (
              <div className="grid min-w-0 grid-cols-1 gap-1.5">
                <label
                  className="text-sm font-semibold"
                  htmlFor={id + "-email"}
                >
                  새 이메일
                </label>
                <Input
                  id={id + "-email"}
                  ref={address}
                  type="email"
                  maxLength={254}
                  required
                  value={email}
                  placeholder="name@example.com"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? id + "-error" : undefined}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setError("")
                  }}
                />
              </div>
            ) : (
              <div className="grid min-w-0 grid-cols-1 gap-1.5">
                <div
                  className="mb-2 flex flex-wrap items-center gap-2 text-sm font-medium"
                  id={id + "-pending"}
                >
                  <Badge variant="outline">인증 대기</Badge>
                  <span className="min-w-0 wrap-anywhere">{email}</span>
                </div>
                <label
                  className="flex items-center gap-2 text-sm font-semibold"
                  htmlFor={id + "-code"}
                >
                  <KeyRound className="size-4" aria-hidden />
                  인증 코드
                </label>
                <p
                  id={id + "-hint"}
                  className="text-xs wrap-anywhere text-muted-foreground"
                >
                  메일은 보내지 않아요. 예제 코드{" "}
                  <strong className="text-foreground">483291</strong>을 입력해
                  주세요.
                </p>
                <InputOTP
                  className="w-full [&_[data-slot=input-otp-slot]]:min-w-0 [&_[data-slot=input-otp-slot]]:flex-1 [&>span]:w-full [&>span]:max-w-56"
                  ref={otp}
                  id={id + "-code"}
                  value={code}
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    id +
                    "-pending " +
                    id +
                    "-hint" +
                    (error ? " " + id + "-error" : "")
                  }
                  onChange={(value) => {
                    setCode(value)
                    setError("")
                  }}
                />
              </div>
            )}
            {error && (
              <p
                role="alert"
                id={id + "-error"}
                className="text-xs text-destructive"
              >
                {error}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-1">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={closeForm}
              >
                취소
              </Button>
              <Button type="submit" size="sm">
                {step === "email" ? "인증하기" : "코드 확인"}
              </Button>
            </div>
          </form>
        )}
      </div>
      <p className="mt-4 text-sm/5 break-keep text-muted-foreground">
        인증한 이메일만 기본 주소로 쓸 수 있어요.
      </p>
      <AlertDialog
        open={Boolean(removing)}
        onOpenChange={(open) => {
          if (!open) setRemoving("")
        }}
      >
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            const previous = returnFocus.current
            if (previous?.isConnected) previous.focus()
            else add.current?.focus()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>이메일을 삭제할까요?</AlertDialogTitle>
            <AlertDialogDescription className="wrap-anywhere">
              {removing} 주소를 연락처에서 지워요. 나중에 다시 인증해 추가할 수
              있어요.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/85"
              onClick={() => {
                update(
                  contacts.filter(
                    (item) => item.email !== removing || item.primary
                  ),
                  "이메일을 삭제했어요."
                )
                setRemoving("")
              }}
            >
              삭제하기
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
