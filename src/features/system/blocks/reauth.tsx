"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { LockKeyhole, ShieldCheck } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

type Props = {
  account?: { name: string; email: string }
  onConfirm?: (
    password: string,
    draft: string,
    signal: AbortSignal
  ) => void | Promise<void>
}

export default function Example({
  account = { name: "이서윤", email: "seoyun@example.com" },
  onConfirm,
}: Props = {}) {
  const id = useId()
  const initialDraft = "이번 주 수정 사항을 정리하고 팀에 공유할게요."
  const [draft, setDraft] = useState(initialDraft)
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [verified, setVerified] = useState(false)
  const note = useRef<HTMLTextAreaElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const pendingRequest = useRef<AbortController>(null)
  const selection = useRef<[number, number]>([0, 0])

  useEffect(() => () => pendingRequest.current?.abort(), [])

  function changeOpen(next: boolean) {
    if (!next) {
      pendingRequest.current?.abort()
      pendingRequest.current = null
      setPending(false)
      setPassword("")
      setError("")
    }
    setOpen(next)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (pendingRequest.current) return
    if (!password) {
      setError("비밀번호를 입력해 주세요.")
      input.current?.focus()
      return
    }
    const request = new AbortController()
    pendingRequest.current = request
    setPending(true)
    setError("")
    try {
      await onConfirm?.(password, draft, request.signal)
      if (request.signal.aborted) return
      setVerified(true)
      changeOpen(false)
    } catch {
      if (!request.signal.aborted) {
        setError("본인 확인에 실패했어요. 비밀번호를 확인해 주세요.")
        requestAnimationFrame(() => {
          const node = input.current
          if (
            !request.signal.aborted &&
            node &&
            (document.activeElement === document.body ||
              document.activeElement === node.closest('[role="dialog"]'))
          )
            node.select()
        })
      }
    } finally {
      if (pendingRequest.current === request) {
        pendingRequest.current = null
        setPending(false)
      }
    }
  }

  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="reauth"
      className="mx-auto w-full max-w-[34rem] min-w-0 py-4 [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11 [&_textarea]:min-h-28"
    >
      <div className="grid gap-5">
        <div className="min-w-0">
          <h3
            id={id + "-title"}
            className="text-xl/7 font-semibold tracking-tight break-keep"
          >
            이어 쓰던 초안
          </h3>
          <p className="mt-1 text-[13px]/5 break-keep text-muted-foreground">
            편집하던 내용은 그대로 남아 있어요.
          </p>
          <div className="mt-4 grid gap-1.5">
            <label
              htmlFor={id + "-draft"}
              className="text-xs font-medium text-muted-foreground"
            >
              작업 메모
            </label>
            <Textarea
              id={id + "-draft"}
              ref={note}
              value={draft}
              onChange={(e) => setDraft(e.currentTarget.value)}
              onBlur={(e) => {
                selection.current = [
                  e.currentTarget.selectionStart,
                  e.currentTarget.selectionEnd,
                ]
              }}
              className="min-h-22 resize-y"
            />
          </div>
        </div>
        <div className="grid gap-3 border-t border-border pt-4">
          <div className="flex min-w-0 items-start gap-2.5" role="status">
            {verified ? (
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0 text-(--ui-secondary-fg,var(--foreground))"
                aria-hidden
              />
            ) : (
              <LockKeyhole
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
            )}
            <div className="space-y-0.5">
              <p className="text-sm font-medium">
                {verified ? "다시 이어서 작업해 보세요" : "세션이 끝났어요"}
              </p>
              <p className="text-xs leading-5 break-keep text-muted-foreground">
                {verified
                  ? "확인한 계정으로 작업 메모를 이어서 쓸 수 있어요."
                  : "정보를 보호하기 위해 저장 전에 본인 확인이 필요해요."}
              </p>
            </div>
          </div>
          <Dialog open={open} onOpenChange={changeOpen}>
            {verified ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="justify-self-end"
                onClick={() => setVerified(false)}
              >
                다시 시연하기
              </Button>
            ) : (
              <DialogTrigger asChild>
                <Button size="sm" className="justify-self-end">
                  본인 확인하기
                </Button>
              </DialogTrigger>
            )}
            <DialogContent
              showCloseButton={false}
              overlayVariant="blur"
              className="grid gap-4 sm:max-w-[24rem]"
              onCloseAutoFocus={(event) => {
                event.preventDefault()
                note.current?.focus({ preventScroll: true })
                note.current?.setSelectionRange(...selection.current)
              }}
            >
              <div className="grid gap-1.5">
                <DialogTitle>본인 확인</DialogTitle>
                <p className="line-clamp-1 text-sm text-muted-foreground">
                  {draft === initialDraft && !onConfirm
                    ? initialDraft
                    : "작성 중인 문서 · 마지막 줄 " +
                      (draft.split("\n").at(-1)?.length ?? 0) +
                      "자"}
                </p>
                <DialogDescription>
                  작업 메모를 저장하려면 본인 확인이 필요해요. 확인 후 초안으로
                  돌아가요.
                </DialogDescription>
              </div>
              <div className="flex min-w-0 items-center gap-2.5 rounded-xl bg-muted/60 p-2.5">
                <Avatar className="shrink-0">
                  <AvatarFallback className="bg-primary/10 text-(--ui-secondary-fg,var(--foreground))">
                    {account.name.slice(0, 1)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-semibold">{account.name.slice(0, 1)}••</p>
                  <p className="text-xs break-all text-muted-foreground">
                    {account.email.replace(/^(.).+(@.*)$/, "$1•••$2")}
                  </p>
                </div>
              </div>
              <form
                noValidate
                autoComplete={onConfirm ? undefined : "off"}
                className="grid gap-3.5"
                aria-busy={pending}
                onSubmit={submit}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.nativeEvent.isComposing)
                    e.preventDefault()
                }}
              >
                <div className="grid gap-1.5">
                  <label htmlFor={id + "-password"} className="font-medium">
                    비밀번호
                  </label>
                  <Input
                    id={id + "-password"}
                    ref={input}
                    required
                    type="password"
                    disabled={pending}
                    autoComplete={onConfirm ? "current-password" : "off"}
                    value={password}
                    aria-invalid={!!error}
                    aria-describedby={
                      error ? id + "-password-error" : undefined
                    }
                    onChange={(e) => {
                      setPassword(e.currentTarget.value)
                      setError("")
                    }}
                  />
                  {error && (
                    <FieldError id={id + "-password-error"}>{error}</FieldError>
                  )}
                  {!onConfirm && (
                    <p className="text-xs leading-5 break-keep text-muted-foreground">
                      예제용 값만 입력해 주세요. 입력값은 보내지 않아요.
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => changeOpen(false)}
                  >
                    취소
                  </Button>
                  <Button type="submit" disabled={pending}>
                    {pending ? "확인하는 중…" : "확인하고 돌아가기"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </section>
  )
}
