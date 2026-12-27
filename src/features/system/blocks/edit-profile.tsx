"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { PencilLine } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export type Profile = { name: string; bio: string }
const initial = {
  name: "김서아",
  bio: "Studio에서 팀의 작업을 정리하고 있어요.",
}
const limit = 120

export default function Example({
  initialProfile = initial,
  onSave,
}: {
  initialProfile?: Profile
  onSave?: (profile: Profile) => void | Promise<void>
} = {}) {
  const id = useId()
  const name = useRef<HTMLInputElement>(null)
  const { run, pending } = useSingleRequest()
  const [saved, setSaved] = useState(initialProfile)
  const [draft, setDraft] = useState(initialProfile)
  const [saveError, setSaveError] = useState("")
  const [error, setError] = useState("")
  const changedName = draft.name !== saved.name
  const changedBio = draft.bio !== saved.bio
  const dirty = changedName || changedBio
  const fieldMark = (
    <span
      className="ms-1.5 text-xs font-medium text-(--ui-secondary-fg,var(--foreground))"
      aria-hidden
    >
      수정 중
    </span>
  )

  function edit(key: keyof Profile, value: string) {
    setDraft((previous) => ({ ...previous, [key]: value }))
    setSaveError("")
    if (key === "name") setError("")
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || !dirty) return
    if (!draft.name.trim()) {
      setError("이름을 입력해 주세요.")
      name.current?.focus()
      return
    }
    const next = { name: draft.name.trim(), bio: draft.bio.trim() }
    setSaveError("")
    const result = await run(() => onSave?.(next))
    if (!result) return
    if (!result.ok) {
      setSaveError("입력한 내용은 그대로예요. 다시 저장해 주세요.")
      return
    }
    setSaved(next)
    setDraft(next)
    toast.success("프로필을 저장했어요.")
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) name.current?.focus()
    })
  }

  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="edit-profile"
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <div className="flex items-center gap-3">
        <Avatar className="size-12 shrink-0 rounded-[16px]">
          <AvatarFallback className="rounded-[16px] bg-(--ui-action,var(--primary))/12 font-semibold text-(--ui-secondary-fg,var(--foreground))">
            {saved.name.slice(-2)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold">{saved.name}</p>
          <p className="text-xs text-muted-foreground">Studio · 내 계정</p>
        </div>
        <PencilLine
          className="ms-auto size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
      </div>
      <h2
        id={id + "-title"}
        className="mt-5 text-xl/7 font-semibold tracking-tight"
      >
        프로필 편집
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        팀원에게 보이는 이름과 소개를 바꿔요.
      </p>
      <form
        aria-busy={pending}
        className="mt-5 grid gap-4"
        onSubmit={save}
        noValidate
      >
        <div className="grid gap-1.5">
          <label className="text-sm font-medium" htmlFor={id + "-name"}>
            이름{changedName && fieldMark}
          </label>
          <Input
            id={id + "-name"}
            autoComplete="name"
            ref={name}
            value={draft.name}
            maxLength={40}
            required
            disabled={pending}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? id + "-error" : undefined}
            onChange={(event) => edit("name", event.target.value)}
          />
          {error && (
            <p
              role="alert"
              id={id + "-error"}
              className="text-xs text-destructive"
            >
              {error}
            </p>
          )}
        </div>
        <div className="grid gap-1.5">
          <label
            className="flex items-end justify-between gap-2 text-sm font-medium"
            htmlFor={id + "-bio"}
          >
            <span>한 줄 소개{changedBio && fieldMark}</span>
            <span
              aria-hidden
              className="text-xs font-normal text-muted-foreground tabular-nums"
            >
              {draft.bio.length}/{limit}
            </span>
          </label>
          <Textarea
            id={id + "-bio"}
            aria-describedby={id + "-bio-hint"}
            className="max-h-32 min-h-20 resize-y overflow-y-auto"
            maxLength={limit}
            value={draft.bio}
            disabled={pending}
            onChange={(event) => edit("bio", event.target.value)}
          />
          <p id={id + "-bio-hint"} className="sr-only">
            최대 {limit}자까지 적을 수 있어요.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
          {saveError ? (
            <p
              role="alert"
              className="min-w-0 grow basis-40 text-xs/5 break-keep text-destructive"
            >
              {saveError}
            </p>
          ) : (
            !pending && (
              <p className="text-xs text-muted-foreground">
                {!dirty ? (
                  "변경사항이 없어요."
                ) : (
                  <span role="status">
                    {changedName && changedBio
                      ? "이름과 소개"
                      : changedName
                        ? "이름"
                        : "소개"}{" "}
                    · 저장 전
                  </span>
                )}
              </p>
            )
          )}
          <div className="ms-auto flex flex-wrap gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!dirty || pending}
              onClick={() => {
                setDraft(saved)
                setError("")
                setSaveError("")
                name.current?.focus()
              }}
            >
              취소
            </Button>
            <Button type="submit" size="sm" disabled={!dirty || pending}>
              {pending ? "저장 중…" : "저장하기"}
            </Button>
          </div>
        </div>
      </form>
    </section>
  )
}
