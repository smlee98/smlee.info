"use client"

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { Link2, Lock, UserRoundPlus, UsersRound, X } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Combobox } from "@/components/ui/autocomplete"
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const people = [
  { value: "seoa", label: "김서아", email: "seoa@example.com" },
  { value: "yujin", label: "이유진", email: "yujin@example.com" },
  { value: "harin", label: "박하린", email: "harin@example.com" },
  { value: "dowon", label: "정도원", email: "dowon@example.com" },
]
type Role = "viewer" | "editor"
export type Grant = { person: string; role: Role }
const initial: Grant[] = [{ person: "yujin", role: "viewer" }]
const roleName = { viewer: "읽기", editor: "편집" }
export default function Example({
  shareLink,
  onChange,
}: {
  shareLink?: string
  onChange?: (grants: readonly Grant[]) => void | Promise<void>
} = {}) {
  const id = useId()
  const [grants, setGrants] = useState(initial)
  const [before, setBefore] = useState<Grant[]>(initial)
  const [chosen, setChosen] = useState<string[]>([])
  const [lookup, setLookup] = useState("")
  const [role, setRole] = useState<Role>("viewer")
  const [error, setError] = useState("")
  const [copyError, setCopyError] = useState(false)
  const { run, pending } = useSingleRequest()
  const { run: copy, pending: copying } = useSingleRequest()
  const search = useRef<HTMLDivElement>(null)
  const permissions = useRef(new Map<string, HTMLButtonElement>())
  const returnToSearch = useRef(false)
  function focusSearch(last?: string) {
    const input = search.current?.querySelector<HTMLInputElement>(
      'input[role="combobox"]:not(:disabled)'
    )
    ;(input ?? permissions.current.get(last ?? ""))?.focus()
  }
  useLayoutEffect(() => {
    if (!returnToSearch.current) return
    returnToSearch.current = false
    const active = document.activeElement
    if (
      active === document.body ||
      (active?.matches(":disabled") &&
        search.current?.closest("section")?.contains(active))
    )
      focusSearch(grants.at(-1)?.person)
  }, [grants])
  const link = shareLink ?? "https://example.com/studio/release-notes"
  const candidates = people.filter(
    (p) => p.value !== "seoa" && !grants.some((g) => g.person === p.value)
  )
  const person = (key: string) => people.find((p) => p.value === key)
  const existing = people.find(
    (p) => (p.label === lookup || p.email === lookup) && !candidates.includes(p)
  )
  const existingRole = grants.find((g) => g.person === existing?.value)?.role
  const access = existingRole ? roleName[existingRole] : "소유자"
  async function save(
    next: Grant[],
    message: string,
    returnFocusTo?: HTMLButtonElement
  ) {
    setError("")
    const result = await run(() => onChange?.(next), { returnFocusTo })
    if (!result) return
    if (!result.ok) {
      setError("공유 대상을 바꾸지 못했어요. 다시 시도해 주세요.")
      return
    }
    returnToSearch.current = next.length !== grants.length
    if (next.length > grants.length) setChosen([])
    setBefore(grants)
    setGrants(next)
    toast.success(message)
  }
  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (existing) {
      permissions.current.get(existing.value)?.focus()
      return
    }
    const next = candidates.find((p) => p.value === chosen[0])
    if (!next) {
      setError("공유할 사람을 선택해 주세요.")
      focusSearch()
      return
    }
    void save(
      [...grants, { person: next.value, role }],
      next.label + "님을 추가했어요."
    )
  }
  return (
    <section
      aria-labelledby={id}
      data-block-preview="sharing"
      className="mx-auto w-full max-w-[34rem] min-w-0 py-4 [&_button]:min-h-11 [&_input]:min-h-11 [&_li]:flex-wrap"
    >
      <header className="flex items-start justify-between gap-1.5 border-b border-border/65 pb-3">
        <div>
          <p className="text-xs/4 text-muted-foreground">문서 · 배포 노트</p>
          <h3 id={id} className="text-xl/7 font-semibold tracking-tight">
            공유 대상 설정
          </h3>
        </div>
        <AvatarGroup
          max={3}
          className="-space-x-1 ps-2 [&_[data-slot=avatar-group-count]]:size-7"
          aria-hidden
        >
          {["seoa", ...grants.map((g) => g.person)].map((key) => (
            <Avatar size="sm" key={key}>
              <AvatarFallback>{person(key)?.label.at(-2)}</AvatarFallback>
            </Avatar>
          ))}
        </AvatarGroup>
      </header>
      <div className="py-4 text-[15px]/6" aria-live="polite">
        {grants.map((g) => (
          <p key={g.person}>
            {person(g.person)?.label}님은 배포 노트를{" "}
            {g.role === "editor" ? "읽고 수정할" : "읽을"} 수 있어요.
          </p>
        ))}
        {before !== grants && (
          <p className="mt-2 text-sm text-muted-foreground">
            변경 전 ·{" "}
            {before
              .map((g) => person(g.person)?.label + " " + roleName[g.role])
              .join(", ") || "소유자만"}
          </p>
        )}
      </div>
      <form onSubmit={add} className="grid gap-2 py-3">
        <div ref={search} className="min-w-0 [&>div]:max-w-none">
          <Combobox
            label="작업실 멤버"
            items={candidates.map(({ value, label, email }) => ({
              value,
              label: label + " · " + email,
            }))}
            value={chosen}
            emptyMessage={existing ? "" : undefined}
            onQueryChange={(value) => {
              setLookup(value.trim().normalize().toLowerCase())
              setChosen([])
              setError("")
            }}
            onValueChange={(next) => {
              setLookup("")
              setChosen(next)
              setError("")
            }}
            multiple={false}
            disabled={pending || !candidates.length}
          />
        </div>
        <div className="flex items-center justify-end gap-2">
          {existing ? (
            <>
              <span
                role="status"
                className="me-auto text-xs text-muted-foreground"
              >
                이미 공유 중 · {access}
              </span>
              {existingRole && (
                <Button
                  variant="tertiary"
                  type="button"
                  size="sm"
                  onClick={() =>
                    permissions.current.get(existing.value)?.focus()
                  }
                >
                  권한 보기
                </Button>
              )}
            </>
          ) : (
            <>
              <Select
                value={role}
                onValueChange={(value) => setRole(value as Role)}
                disabled={pending || !candidates.length}
              >
                <SelectTrigger aria-label="새 멤버 권한" size="sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">읽기</SelectItem>
                  <SelectItem value="editor">편집</SelectItem>
                </SelectContent>
              </Select>
              <Button
                type="submit"
                size="sm"
                loading={pending}
                disabled={!chosen.length}
              >
                <UserRoundPlus aria-hidden />
                추가
              </Button>
            </>
          )}
        </div>
      </form>
      <div className="border-t border-border/65 py-2">
        <p className="flex items-center gap-1.5 pb-1 text-xs text-muted-foreground">
          <UsersRound aria-hidden size={13} />
          접근할 수 있는 사람 {grants.length + 1}명
        </p>
        <ul aria-label="공유 멤버" className="divide-y divide-border/55">
          <li className="flex items-center gap-2 py-2.5">
            <Avatar size="sm" aria-hidden>
              <AvatarFallback className="bg-blue-500/10 text-blue-700 dark:text-blue-300">
                서아
              </AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1 text-sm font-medium">김서아</span>
            <Badge variant="secondary">소유자</Badge>
          </li>
          {grants.map((g) => (
            <li
              key={g.person}
              className="flex flex-wrap items-center gap-x-1.5 gap-y-1 py-2.5"
            >
              <Avatar size="sm" aria-hidden className="@max-[14rem]:hidden">
                <AvatarFallback>
                  {person(g.person)?.label.slice(-2)}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 basis-16 text-sm font-medium break-keep">
                {person(g.person)?.label}
              </span>
              <div className="ms-auto flex items-center justify-end gap-1">
                <Select
                  value={g.role}
                  onValueChange={(value) =>
                    void save(
                      grants.map((row) =>
                        row.person === g.person
                          ? { ...row, role: value as Role }
                          : row
                      ),
                      person(g.person)?.label +
                        "님의 권한을 " +
                        roleName[value as Role] +
                        (value === "editor" ? "으로" : "로") +
                        " 바꿨어요.",
                      permissions.current.get(g.person)
                    )
                  }
                  disabled={pending}
                >
                  <SelectTrigger
                    ref={(node) => {
                      if (node) permissions.current.set(g.person, node)
                      else permissions.current.delete(g.person)
                    }}
                    aria-label={person(g.person)?.label + " 권한"}
                    size="sm"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="viewer">읽기</SelectItem>
                    <SelectItem value="editor">편집</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  disabled={pending}
                  aria-label={person(g.person)?.label + " 권한 제거"}
                  onClick={() =>
                    void save(
                      grants.filter((row) => row.person !== g.person),
                      person(g.person)?.label + "님의 권한을 제거했어요."
                    )
                  }
                >
                  <X aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {error && (
        <p role="alert" className="my-1 text-xs/4 text-destructive">
          {error}
        </p>
      )}
      <footer className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/55 p-2.5">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock aria-hidden size={13} />
          초대를 수락한 사람만 열 수 있어요.
        </span>
        <Button
          type="button"
          variant="tertiary"
          size="xs"
          loading={copying}
          onClick={async (event) => {
            setCopyError(false)
            const result = await copy(
              () => navigator.clipboard.writeText(link),
              { returnFocusTo: event.currentTarget }
            )
            if (!result) return
            if (!result.ok) setCopyError(true)
            else
              toast.success(
                (shareLink ? "공유 링크" : "예시 공유 링크") + "를 복사했어요."
              )
          }}
        >
          <Link2 aria-hidden />
          링크 복사
        </Button>
        {copyError && (
          <p
            role="alert"
            className="w-full text-xs wrap-anywhere text-destructive"
          >
            자동으로 복사하지 못했어요. 주소를 직접 복사해 주세요. {link}
          </p>
        )}
      </footer>
    </section>
  )
}
