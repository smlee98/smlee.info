"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { Check, Link2, Lock, UserRoundPlus, UsersRound, X } from "lucide-react"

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
  const [chosen, setChosen] = useState<string[]>([])
  const [role, setRole] = useState<Role>("viewer")
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const [copy, setCopy] = useState<"idle" | "success" | "error">("idle")
  const [pending, setPending] = useState(false)
  const busy = useRef(false)
  const search = useRef<HTMLDivElement>(null)
  const link = shareLink ?? "https://example.com/studio/release-notes"
  const candidates = people.filter(
    (p) => p.value !== "seoa" && !grants.some((g) => g.person === p.value)
  )
  const person = (key: string) => people.find((p) => p.value === key)
  async function save(next: Grant[], message: string) {
    if (busy.current) return false
    busy.current = true
    setPending(true)
    setError("")
    setNotice("")
    try {
      await onChange?.(next)
      setGrants(next)
      setNotice(message)
      return true
    } catch {
      setError("공유 대상을 바꾸지 못했어요. 다시 시도해 주세요.")
      return false
    } finally {
      busy.current = false
      setPending(false)
    }
  }
  function focusSearch() {
    requestAnimationFrame(() =>
      search.current?.querySelector("input")?.focus({ preventScroll: true })
    )
  }
  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = candidates.find((p) => p.value === chosen[0])
    if (!next) {
      setError("공유할 사람을 선택해 주세요.")
      focusSearch()
      return
    }
    if (
      await save(
        [...grants, { person: next.value, role }],
        next.label + "님을 추가했어요."
      )
    ) {
      setChosen([])
      focusSearch()
    }
  }
  return (
    <section
      aria-labelledby={id}
      data-block-preview="sharing"
      className="studio-block max-w-[26rem] p-4 @min-[21rem]:p-5"
    >
      <header className="flex items-start justify-between gap-1.5 border-b border-border/65 pb-3">
        <div>
          <p className="text-xs/4 text-muted-foreground">문서 · 배포 노트</p>
          <h3 id={id} className="text-base/5 font-semibold tracking-tight">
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
              <AvatarFallback>{person(key)?.label.slice(-2)}</AvatarFallback>
            </Avatar>
          ))}
        </AvatarGroup>
      </header>
      <form onSubmit={add} className="grid gap-2 py-3">
        <div ref={search} className="min-w-0 [&>div]:max-w-none">
          <Combobox
            label="작업실 멤버"
            items={candidates.map(({ value, label, email }) => ({
              value,
              label: label + " · " + email,
            }))}
            value={chosen}
            onValueChange={(next) => {
              setChosen(next)
              setError("")
            }}
            multiple={false}
            disabled={pending || !candidates.length}
          />
        </div>
        <div className="flex items-center justify-end gap-2">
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
        </div>
      </form>
      <div className="border-t border-border/65 py-2">
        <p className="flex items-center gap-1.5 pb-1 text-xs text-muted-foreground">
          <UsersRound aria-hidden size={13} />
          접근할 수 있는 사람
        </p>
        <ul className="divide-y divide-border/55">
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
              className="flex flex-wrap items-center gap-x-2 gap-y-1.5 py-2.5"
            >
              <Avatar size="sm" aria-hidden>
                <AvatarFallback>
                  {person(g.person)?.label.slice(-2)}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 basis-16 text-sm font-medium">
                {person(g.person)?.label}
              </span>
              <div className="ms-auto flex w-full items-center justify-end gap-1.5 @min-[17rem]:w-auto">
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
                        "로 바꿨어요."
                    )
                  }
                  disabled={pending}
                >
                  <SelectTrigger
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
                  onClick={async () => {
                    if (
                      await save(
                        grants.filter((row) => row.person !== g.person),
                        person(g.person)?.label + "님의 권한을 제거했어요."
                      )
                    )
                      focusSearch()
                  }}
                >
                  <X aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {(notice || error) && (
        <p
          role={error ? "alert" : "status"}
          className={
            "my-1 text-xs/4 " +
            (error ? "text-destructive" : "text-muted-foreground")
          }
        >
          {error || notice}
        </p>
      )}
      <footer className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/55 p-2.5">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock aria-hidden size={13} />
          초대한 사람만 열 수 있어요.
        </span>
        <Button
          type="button"
          variant="tertiary"
          size="xs"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link)
              setCopy("success")
            } catch {
              setCopy("error")
            }
          }}
        >
          {copy === "success" ? (
            <>
              <Check aria-hidden />
              복사했어요
            </>
          ) : (
            <>
              <Link2 aria-hidden />
              링크 복사
            </>
          )}
        </Button>
        {copy === "error" && (
          <p
            role="alert"
            className="w-full text-xs wrap-anywhere text-destructive"
          >
            자동으로 복사하지 못했어요. 주소를 직접 복사해 주세요. {link}
          </p>
        )}
        {copy === "success" && (
          <span role="status" className="sr-only">
            {shareLink ? "공유 링크" : "예시 공유 링크"}를 복사했어요.
          </span>
        )}
      </footer>
    </section>
  )
}
