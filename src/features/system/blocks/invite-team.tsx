"use client"

import { useId, useRef, useState } from "react"
import { Check, MailPlus, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TagGroup } from "@/components/ui/tag-group"

type Role = "editor" | "viewer"
type Invitation = { email: string; role: Role }
type Props = {
  /** Return only the email addresses that failed to send. */
  onInvite?: (
    invitations: Invitation[]
  ) => readonly string[] | Promise<readonly string[]>
}
const roleNames = { editor: "편집자", viewer: "뷰어" }
const sample = ["yujin@example.com", "harin@example.com"]

export default function Example({ onInvite }: Props = {}) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const busy = useRef(false)
  const [draft, setDraft] = useState("")
  const [list, setList] = useState<string[]>(onInvite ? [] : sample)
  const [role, setRole] = useState<Role>("editor")
  const [sent, setSent] = useState<string[]>([])
  const [failed, setFailed] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  function add() {
    const values = draft
      .toLowerCase()
      .split(/[\s,;]+/)
      .filter(Boolean)
    if (!values.length) {
      setError("추가할 이메일을 입력해 주세요.")
      input.current?.focus()
      return
    }
    if (
      values.some(
        (value) =>
          value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      )
    ) {
      setError("이메일 주소를 확인해 주세요.")
      input.current?.focus()
      return
    }
    const next = [
      ...new Set([...list, ...values.filter((value) => !sent.includes(value))]),
    ]
    if (next.length > 10) {
      setError("한 번에 최대 10명까지 추가할 수 있어요.")
      return
    }
    setList(next)
    setDraft("")
    setError(
      next.length === list.length ? "이미 추가했거나 초대한 이메일이에요." : ""
    )
    input.current?.focus()
  }

  async function invite() {
    if (busy.current || !list.length) return
    if (draft.trim()) {
      setError("입력한 이메일을 먼저 목록에 추가해 주세요.")
      input.current?.focus()
      return
    }
    busy.current = true
    setSaving(true)
    setError("")
    try {
      const notSent = onInvite
        ? await onInvite(list.map((email) => ({ email, role })))
        : list.filter(
            (email) => email === "harin@example.com" && !failed.includes(email)
          )
      const remains = list.filter((email) => notSent.includes(email))
      setSent((previous) => [
        ...previous,
        ...list.filter((email) => !notSent.includes(email)),
      ])
      setList(remains)
      setFailed(remains)
    } catch {
      setError("초대를 보내지 못했어요. 다시 시도해 주세요.")
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="invite-team"
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <span className="studio-block-icon mb-4 grid">
        <MailPlus className="size-5" aria-hidden />
      </span>
      <h2 id={id + "-title"} className="text-xl/7 font-semibold tracking-tight">
        팀원 초대
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        작업실에 함께할 사람을 추가해 주세요.
      </p>
      <div className="mt-5 grid gap-2">
        <Label htmlFor={id + "-email"}>이메일</Label>
        <div className="flex min-w-0 items-center gap-2">
          <Input
            ref={input}
            id={id + "-email"}
            className="min-w-0"
            placeholder="me@team.kr"
            type="text"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby={id + "-hint"}
            aria-invalid={!!error}
            value={draft}
            readOnly={saving}
            onChange={(e) => {
              setDraft(e.target.value)
              setError("")
            }}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.nativeEvent.isComposing &&
                e.keyCode !== 229
              ) {
                e.preventDefault()
                if (!saving) add()
              }
            }}
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={saving}
            onClick={add}
          >
            추가
          </Button>
        </div>
        <p id={id + "-hint"} className="text-xs text-muted-foreground">
          여러 주소는 쉼표나 공백으로 구분해 주세요.
        </p>
        {list.length > 0 && (
          <div className="mt-0.5 [&_li]:max-w-full [&_li]:wrap-anywhere [&_li_button]:shrink-0">
            <fieldset disabled={saving} aria-label="초대할 이메일 편집">
              <TagGroup
                label="초대할 이메일"
                items={list.map((email) => ({ value: email, label: email }))}
                onRemove={(email) => {
                  setList(list.filter((value) => value !== email))
                  setFailed(failed.filter((value) => value !== email))
                  if (list.length === 1)
                    requestAnimationFrame(() => input.current?.focus())
                }}
              />
            </fieldset>
          </div>
        )}
      </div>
      <div className="mt-4 grid gap-2">
        <Label htmlFor={id + "-role"}>역할</Label>
        <Select
          value={role}
          onValueChange={(value) => setRole(value as Role)}
          disabled={saving}
        >
          <SelectTrigger id={id + "-role"} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(roleNames).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          {role === "editor"
            ? "문서를 보고 수정할 수 있어요."
            : "문서를 볼 수 있지만 수정할 수 없어요."}
        </p>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-xs/5 text-destructive">
          {error}
        </p>
      )}
      <div role="status" className="space-y-2 text-xs/5 not-empty:mt-4">
        {sent.length > 0 && (
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <Check className="size-3.5" aria-hidden />
            {sent.length}명에게 초대를 보냈어요{onInvite ? "." : " (시연)."}
          </p>
        )}
        {failed.length > 0 && (
          <p className="font-medium text-destructive">
            {failed.length}명에게는 보내지 못했어요. 남은 주소만 다시 보낼 수
            있어요.
          </p>
        )}
      </div>
      <Button
        type="button"
        className="mt-3 w-full"
        loading={saving}
        disabled={!list.length}
        onClick={invite}
      >
        <Send aria-hidden />
        {failed.length ? "남은 초대 다시 보내기" : "초대 보내기"}
      </Button>
      {!onInvite && (
        <p className="mt-3 text-xs text-muted-foreground">
          예제에서는 이메일을 보내지 않아요.
        </p>
      )}
    </section>
  )
}
