"use client"

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { ArrowLeft, ArrowRight, Check, Send } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { focusInStep, useStepFocus } from "@/hooks/use-step-focus"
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
import { Stepper } from "@/components/ui/stepper"
import { TagGroup } from "@/components/ui/tag-group"

type Workspace = { name: string; address: string; purpose: string }
type Props = {
  checkAddress?: (address: string) => boolean | Promise<boolean>
  onCreate?: (workspace: Workspace) => void | Promise<void>
}
const demo = { name: "", address: "", purpose: "team" }
const purposes = {
  team: "팀 프로젝트",
  individual: "개인 작업",
  school: "학습과 연구",
}

export default function Example({
  checkAddress,
  onCreate,
  onInvite,
  entry,
}: Props & InviteProps & { entry?: "invite-team" } = {}) {
  const id = useId()
  const [step, setStep] = useState(entry ? "invite" : "name")
  const [value, setValue] = useState(
    entry ? { name: "Studio", address: "studio", purpose: "team" } : demo
  )
  const { run, pending: busy } = useSingleRequest()
  const [error, setError] = useState<{
    field?: keyof Workspace
    message: string
  }>()
  const heading = useRef<HTMLHeadingElement>(null)
  const name = useRef<HTMLInputElement>(null)
  const address = useRef<HTMLInputElement>(null)
  const purpose = purposes[value.purpose as keyof typeof purposes]
  useStepFocus(step, heading)
  useLayoutEffect(() => {
    if (!busy && error?.field === "address") focusInStep(address.current)
  }, [busy, error])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || step === "done") return
    if (step === "name") {
      const cleaned = value.name.trim()
      if (!cleaned) {
        setError({ field: "name", message: "작업실 이름을 입력해 주세요." })
        name.current?.focus()
        return
      }
      setValue({ ...value, name: cleaned })
      setStep("address")
      return
    }
    const cleaned = value.address.trim().toLowerCase()
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleaned) ||
      cleaned.length < 3 ||
      cleaned.length > 24
    ) {
      setError({
        field: "address",
        message: "영문 소문자, 숫자, 하이픈으로 3~24자를 입력해 주세요.",
      })
      return
    }
    setError(undefined)
    const availability = await run(
      () =>
        checkAddress
          ? checkAddress(cleaned)
          : Boolean(onCreate) ||
            !["studio", "design", "team"].includes(cleaned),
      { restoreFocusOnError: false }
    )
    if (!availability) return
    if (!availability.ok || !availability.value) {
      setError({
        field: "address",
        message: availability.ok
          ? "이미 쓰고 있는 주소예요. 다른 주소를 입력해 주세요."
          : "주소를 확인하지 못했어요. 다시 시도해 주세요.",
      })
      return
    }
    const workspace = { ...value, address: cleaned }
    const result = await run(() => onCreate?.(workspace))
    if (!result) return
    if (!result.ok) {
      setError({ message: "작업실을 만들지 못했어요. 다시 시도해 주세요." })
      return
    }
    setValue(workspace)
    setStep("done")
  }

  if (step === "invite") return <Invite workspace={value} onInvite={onInvite} />
  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="create-workspace"
      className="mx-auto w-full max-w-[28rem] min-w-0 py-4 [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      {step !== "done" && (
        <Stepper
          aria-label="작업실 만들기 단계"
          className="mb-6 border-b border-border pb-2 @max-[16rem]:[&_button]:gap-1 @max-[16rem]:[&_button]:px-1"
          steps={[
            {
              id: "name",
              label: "기본 정보",
              status: step === "address" ? "complete" : undefined,
            },
            {
              id: "address",
              label: "작업실 주소",
            },
          ]}
          value={step}
        />
      )}
      <h2
        ref={heading}
        tabIndex={-1}
        id={id + "-title"}
        className="text-xl/7 font-semibold tracking-tight outline-none"
      >
        {step === "name"
          ? "이름과 사용 목적을 정해요"
          : step === "address"
            ? "작업실 주소를 정해요"
            : "작업실을 만들었어요"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {step === "name"
          ? "함께 쓰는 사람이 알아보기 쉬운 이름이 좋아요."
          : step === "address"
            ? "팀원이 이 주소로 작업실을 찾을 수 있어요."
            : onCreate
              ? "팀원과 주소를 공유해 보세요."
              : "예제 데이터에만 반영했어요."}
      </p>
      {step === "done" ? (
        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-primary/8 p-3">
            <Check aria-hidden className="size-5 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold wrap-anywhere">{value.name}</p>
              <p className="text-sm/6">{purpose}</p>
              <p className="text-xs wrap-anywhere text-muted-foreground">
                studio.example/{value.address}
              </p>
            </div>
          </div>
          <Button onClick={() => setStep("invite")} className="w-full">
            팀원 초대하기
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => {
              setValue(demo)
              setStep("name")
            }}
          >
            다시 시작
          </Button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="mt-5 space-y-4">
          {step === "name" ? (
            <>
              <div className="grid gap-2">
                <Label htmlFor={id + "-name"}>작업실 이름</Label>
                <Input
                  id={id + "-name"}
                  ref={name}
                  value={value.name}
                  maxLength={32}
                  placeholder="예: 제품 디자인"
                  aria-invalid={error?.field === "name"}
                  aria-describedby={
                    error?.field === "name" ? id + "-error" : undefined
                  }
                  onChange={(e) => {
                    const name = e.target.value
                    const address = name
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-|-$/g, "")
                      .slice(0, 24)
                    setValue({
                      ...value,
                      name,
                      address:
                        address.length >= 3
                          ? address
                          : name.trim()
                            ? "team-" +
                              Array.from(name.trim())
                                .slice(0, 4)
                                .map((x) => x.codePointAt(0)?.toString(36))
                                .join("")
                                .slice(0, 19)
                            : "",
                    })
                    setError(undefined)
                  }}
                />
              </div>
              <div className="grid gap-2">
                <p
                  className="text-lg font-semibold break-all text-primary"
                  aria-live="polite"
                >
                  studio.example/{value.address}
                </p>
                <Label htmlFor={id + "-purpose"}>사용 목적</Label>
                <Select
                  value={value.purpose}
                  onValueChange={(purpose) => setValue({ ...value, purpose })}
                >
                  <SelectTrigger id={id + "-purpose"} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(purposes).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          ) : (
            <div className="grid gap-2">
              <p className="mb-2 min-w-0 rounded-xl bg-muted/50 px-3 py-2.5 text-sm/5 wrap-anywhere">
                <span className="font-semibold">{value.name}</span>
                <span className="text-muted-foreground"> · {purpose}</span>
              </p>
              <Label htmlFor={id + "-address"}>작업실 주소</Label>
              <div className="flex min-w-0 flex-wrap items-center gap-1.5 rounded-xl border border-border bg-muted/40 p-1.5 @min-[17rem]:flex-nowrap">
                <span className="ps-2 text-xs text-muted-foreground">
                  studio.example/
                </span>
                <Input
                  id={id + "-address"}
                  ref={address}
                  className="min-w-0 grow"
                  value={value.address}
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={24}
                  readOnly={busy}
                  placeholder="design-team"
                  aria-invalid={error?.field === "address"}
                  aria-describedby={
                    error?.field === "address" ? id + "-error" : undefined
                  }
                  onChange={(e) => {
                    setValue({ ...value, address: e.target.value })
                    setError(undefined)
                  }}
                />
              </div>
              {!onCreate && !checkAddress && (
                <p className="text-xs text-muted-foreground">
                  예제에서 studio는 이미 쓰고 있는 주소예요.
                </p>
              )}
            </div>
          )}
          {error && (
            <p
              id={id + "-error"}
              className="text-xs font-medium text-destructive"
              role="alert"
            >
              {error.message}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {step === "address" && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={busy}
                onClick={() => {
                  setError(undefined)
                  setStep("name")
                }}
              >
                <ArrowLeft aria-hidden /> 이전
              </Button>
            )}
            <Button type="submit" className="min-w-0 flex-1" loading={busy}>
              {step === "name" ? "다음" : "작업실 만들기"}
              <ArrowRight aria-hidden />
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}

type Role = "editor" | "viewer"
type Invitation = { email: string; role: Role }
export type InviteProps = {
  /** Return only the email addresses that failed to send. */
  onInvite?: (
    invitations: Invitation[]
  ) => readonly string[] | Promise<readonly string[]>
}
const duplicateMessage = "이미 추가했거나 초대한 이메일이에요."
const roleNames = { editor: "편집자", viewer: "뷰어" }
const sample = ["yujin@example.com", "harin@example.com"]

function Invite({
  onInvite,
  workspace,
}: InviteProps & { workspace: Workspace }) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const returnFrom = useRef<Element | null>(null)
  const { run, pending: saving } = useSingleRequest()
  const [draft, setDraft] = useState("")
  const [list, setList] = useState<string[]>(onInvite ? [] : sample)
  const [role, setRole] = useState<Role>("editor")
  const [sent, setSent] = useState<string[]>([])
  const [failed, setFailed] = useState<string[]>([])
  const [deliveryError, setDeliveryError] = useState("")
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
    const invalid: string[] = []
    const addresses = new Set(list)
    for (const email of new Set(values)) {
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        invalid.push(email)
      else if (!sent.includes(email)) addresses.add(email)
    }
    if (addresses.size > 10) {
      setError("한 번에 최대 10명까지 추가할 수 있어요.")
      input.current?.focus()
      return
    }
    setList([...addresses])
    setDraft(invalid.join(", "))
    setError(
      invalid.length
        ? "남은 이메일 주소를 확인해 주세요."
        : addresses.size === list.length
          ? duplicateMessage
          : ""
    )
    setDeliveryError("")
    input.current?.focus()
  }
  useLayoutEffect(() => {
    const from = returnFrom.current
    if (!from || saving) return
    returnFrom.current = null
    if (
      document.activeElement === from ||
      document.activeElement === document.body
    )
      input.current?.focus()
  }, [sent, saving])
  async function invite() {
    if (saving || !list.length) return
    if (draft.trim()) {
      setError("입력한 이메일을 먼저 목록에 추가해 주세요.")
      input.current?.focus()
      return
    }
    setDeliveryError("")
    setError("")
    const trigger = document.activeElement
    const result = await run(() =>
      onInvite
        ? onInvite(list.map((email) => ({ email, role })))
        : list.filter(
            (email) => email === "harin@example.com" && !failed.includes(email)
          )
    )
    if (!result) return
    if (!result.ok) {
      setDeliveryError("초대를 보내지 못했어요. 다시 시도해 주세요.")
      return
    }
    const notSent = new Set(
      result.value.map((email) => email.trim().toLowerCase())
    )
    const remains = list.filter((email) => notSent.has(email))
    setSent((previous) => [
      ...previous,
      ...list.filter((email) => !notSent.has(email)),
    ])
    setList(remains)
    setFailed(remains)
    if (!remains.length) returnFrom.current = trigger
  }

  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="invite-team"
      className="mx-auto w-full max-w-[30rem] min-w-0 py-4 [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      <h2 id={id + "-title"} className="text-xl/7 font-semibold tracking-tight">
        {workspace.name}에 팀원 초대
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{workspace.address}</p>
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
            aria-invalid={!!error && error !== duplicateMessage}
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
        <p
          id={id + "-hint"}
          aria-live="polite"
          className={
            error && error !== duplicateMessage
              ? "text-xs/5 text-destructive"
              : "text-xs/5 text-muted-foreground"
          }
        >
          {error || "여러 주소는 쉼표나 공백으로 구분해 주세요."}
        </p>
        {list.length > 0 && (
          <div className="mt-0.5 [&_li]:max-w-full [&_li]:wrap-anywhere [&_li_button]:shrink-0">
            <fieldset disabled={saving} aria-label="초대할 이메일 편집">
              <TagGroup
                label="초대할 이메일"
                items={list.map((email) => ({ value: email, label: email }))}
                onRemove={(email) => {
                  setError("")
                  setDeliveryError("")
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
      {failed.map((email) => (
        <div
          key={email}
          className="grid gap-2 border-l-2 border-destructive ps-3"
        >
          <Label>
            전송 실패 · {email}
            <Input
              defaultValue={email}
              onBlur={(e) => {
                const fixed = e.target.value.trim().toLowerCase()
                if (
                  fixed !== email &&
                  /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fixed) &&
                  !list.includes(fixed) &&
                  !sent.includes(fixed)
                ) {
                  setList(list.map((item) => (item === email ? fixed : item)))
                  setFailed(
                    failed.map((item) => (item === email ? fixed : item))
                  )
                } else e.target.value = email
              }}
            />
          </Label>
        </div>
      ))}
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

      {deliveryError && (
        <p role="alert" className="mt-3 text-xs/5 text-destructive">
          {deliveryError}
        </p>
      )}
      <div role="status" className="space-y-2 text-xs/5 not-empty:mt-4">
        {list.length > 0 && (
          <p className="flex flex-wrap justify-between gap-x-2 border-t border-border/60 pt-3 text-sm font-medium">
            <span>초대할 사람 {list.length}명</span>
            <span className="text-(--ui-secondary-fg,var(--foreground))">
              {roleNames[role]}
            </span>
          </p>
        )}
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
        {failed.length && failed.length === list.length
          ? "남은 초대 다시 보내기"
          : "초대 보내기"}
      </Button>
      {!onInvite && (
        <p className="mt-3 text-xs text-muted-foreground">
          예제에서는 이메일을 보내지 않아요.
        </p>
      )}
    </section>
  )
}
