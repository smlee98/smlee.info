"use client"

import { useId, useRef, useState } from "react"
import {
  Check,
  RotateCcw,
  Search,
  SearchX,
  ShieldCheck,
  UserMinus,
} from "lucide-react"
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Role = "owner" | "editor" | "viewer"
export type Member = {
  id: string
  name: string
  email: string
  role: Role
  activity: string
}

const roleNames: Record<Role, string> = {
  owner: "소유자",
  editor: "편집자",
  viewer: "뷰어",
}
const demoMembers: readonly Member[] = [
  {
    id: "sa",
    name: "김서아",
    email: "seoa@example.com",
    role: "owner",
    activity: "방금",
  },
  {
    id: "yj",
    name: "박유진",
    email: "yujin@example.com",
    role: "editor",
    activity: "1시간 전",
  },
  {
    id: "dm",
    name: "최도민",
    email: "domin@example.com",
    role: "editor",
    activity: "어제",
  },
  {
    id: "hr",
    name: "이하린",
    email: "harin@example.com",
    role: "viewer",
    activity: "3일 전",
  },
]
const roleOrder: Role[] = ["owner", "editor", "viewer"]
const avatarTones = [
  "bg-sky-500/12 text-sky-800 dark:text-sky-200",
  "bg-violet-500/12 text-violet-800 dark:text-violet-200",
  "bg-emerald-500/12 text-emerald-800 dark:text-emerald-200",
  "bg-amber-500/12 text-amber-900 dark:text-amber-200",
]

export default function Example({
  initialMembers = demoMembers,
  onMembersChange,
  onRoleChange,
}: {
  initialMembers?: readonly Member[]
  onRoleChange?: (
    members: readonly Member[],
    role: Role
  ) => Promise<readonly string[]>
  onMembersChange?: (next: readonly Member[]) => void
} = {}) {
  const heading = useId()
  const searchRef = useRef<HTMLInputElement>(null)
  const restore = useRef(false)
  const leavingRole = useRef(false)
  const [members, setMembers] = useState(initialMembers)
  const [failed, setFailed] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [query, setQuery] = useState("")
  const [role, setRole] = useState("all")
  const [selection, setSelection] = useState<string[]>([])
  const [priorMembers, setPriorMembers] = useState<readonly Member[]>()
  const [bulkRole, setBulkRole] = useState<"editor" | "viewer">("viewer")
  const term = query.trim().toLocaleLowerCase("ko-KR")
  const visible = members.filter(
    (member) =>
      (role === "all" || member.role === role) &&
      [member.name, member.email].some((field) =>
        field.toLocaleLowerCase("ko-KR").includes(term)
      )
  )
  const eligible = visible
    .filter(({ role }) => role !== "owner")
    .map(({ id }) => id)
  const checked =
    eligible.length > 0 && eligible.every((id) => selection.includes(id))
  const selected = selection.filter((id) => eligible.includes(id))

  const affected = visible.filter((m) => selected.includes(m.id))
  const roleChanges = affected.filter((m) => m.role !== bulkRole)
  function apply(next: readonly Member[], message: string) {
    setPriorMembers(members)
    toast.success(message)
    setMembers(next)
    onMembersChange?.(next)
  }

  function undo() {
    if (!priorMembers) return
    setMembers(priorMembers)
    onMembersChange?.(priorMembers)
    setPriorMembers(undefined)
    toast.success("변경을 되돌렸어요.")
    searchRef.current?.focus({ preventScroll: true })
  }

  return (
    <section
      aria-labelledby={heading}
      data-block-preview="members"
      className="mx-auto w-full max-w-[54rem] min-w-0 [&_button]:min-h-11 [&_input]:min-h-11 [&_tr]:h-16"
    >
      <header className="flex items-center justify-between gap-2 px-4 pt-4 pb-3.5 @min-[34rem]:px-6">
        <div className="flex items-center gap-2.5">
          <div>
            <p className="text-xs leading-4 font-medium text-muted-foreground">
              작업실
            </p>
            <h3
              id={heading}
              className="text-base leading-snug font-semibold tracking-tight"
            >
              팀 멤버
            </h3>
          </div>
        </div>
        <Badge
          variant="secondary"
          aria-label={"팀 멤버 " + members.length + "명"}
        >
          {members.length}명
        </Badge>
      </header>
      <div className="flex flex-wrap items-center gap-2 px-4 pb-3 @min-[34rem]:px-6">
        <div className="relative min-w-0 flex-1 basis-23 @min-[30rem]:max-w-68">
          <Search
            aria-hidden
            className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            ref={searchRef}
            aria-label="멤버 검색"
            type="search"
            placeholder="이름·이메일"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setSelection([])
            }}
            className="h-8 ps-8 pe-2 text-sm placeholder:text-xs @max-[18rem]:placeholder:text-[11px]"
          />
        </div>
        <Select
          value={role}
          onValueChange={(next) => {
            setRole(next)
            setSelection([])
          }}
        >
          <SelectTrigger size="sm" aria-label="역할 필터" className="gap-1.5">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            <SelectItem value="all">모든 역할</SelectItem>
            {roleOrder.map((option) => (
              <SelectItem key={option} value={option}>
                {roleNames[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {failed.length > 0 && (
        <p role="alert" className="py-3 text-sm text-destructive">
          {members
            .filter((m) => failed.includes(m.id))
            .map((m) => m.name)
            .join(", ")}
          님의 역할을 바꾸지 못했어요. 다시 시도해 주세요.
        </p>
      )}
      <Table aria-label="워크스페이스 멤버" className="table-fixed">
        <TableHeader className="border-y border-border/55 bg-muted/55">
          <TableRow className="hover:bg-transparent">
            <TableHead
              scope="col"
              className="w-9 ps-4 pe-0 @min-[34rem]:w-12 @min-[34rem]:ps-6"
            >
              <Checkbox
                aria-label="검색 결과의 모든 멤버 선택"
                checked={
                  checked ? true : selected.length ? "indeterminate" : false
                }
                disabled={!eligible.length}
                onCheckedChange={(next) =>
                  setSelection(next === true ? eligible : [])
                }
                className="align-middle"
              />
            </TableHead>
            <TableHead scope="col" className="px-2">
              멤버
            </TableHead>
            <TableHead scope="col" className="w-22 ps-0 @min-[29rem]:w-29">
              역할
            </TableHead>
            <TableHead
              scope="col"
              className="hidden w-28 @min-[34rem]:table-cell"
            >
              마지막 활동
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((member) => {
            const index = initialMembers.findIndex(({ id }) => id === member.id)
            const tone = avatarTones[Math.max(index, 0) % avatarTones.length]
            const isSelected = selected.includes(member.id)
            return (
              <TableRow
                key={member.id}
                data-state={isSelected ? "selected" : undefined}
                className="data-[state=selected]:bg-(--ui-action,var(--primary))/8"
              >
                <TableCell className="ps-4 pe-0 @min-[34rem]:ps-6">
                  <Checkbox
                    disabled={member.role === "owner"}
                    aria-label={member.name + " 선택"}
                    checked={isSelected}
                    onCheckedChange={(next) =>
                      setSelection((before) =>
                        next === true
                          ? [...before, member.id]
                          : before.filter((id) => id !== member.id)
                      )
                    }
                    className="align-middle"
                  />
                </TableCell>
                <TableCell className="px-2 py-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar
                      aria-hidden
                      size="sm"
                      className="hidden @min-[22rem]:flex"
                    >
                      <AvatarFallback className={tone}>
                        {member.name.slice(-2)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="grid min-w-0 gap-0.5">
                      <span className="truncate text-[15px] leading-5 font-semibold">
                        {member.name}
                      </span>
                      <span
                        className="truncate text-xs leading-4 text-muted-foreground"
                        title={member.email}
                      >
                        {member.email}
                      </span>
                    </span>
                  </div>
                </TableCell>
                <TableCell className="py-2 ps-0 pe-2.5 @min-[29rem]:pe-3">
                  {member.role === "owner" ? (
                    <Badge variant="secondary" className="gap-0.5">
                      <ShieldCheck
                        aria-hidden
                        className="hidden @min-[22rem]:block"
                      />{" "}
                      소유자
                    </Badge>
                  ) : (
                    <Select
                      value={member.role}
                      onValueChange={(next) => {
                        if (next !== "editor" && next !== "viewer") return
                        if (role !== "all") {
                          leavingRole.current = true
                          setSelection((before) =>
                            before.filter((id) => id !== member.id)
                          )
                        }
                        apply(
                          members.map((item) =>
                            item.id === member.id
                              ? { ...item, role: next }
                              : item
                          ),
                          member.name + "님의 역할을 바꿨어요."
                        )
                      }}
                    >
                      <SelectTrigger
                        aria-label={member.name + " 역할"}
                        size="sm"
                        className="w-full gap-0.5 px-1.5 text-xs @min-[29rem]:w-23 @min-[29rem]:gap-1.5 @min-[29rem]:px-2.5"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent
                        position="popper"
                        align="end"
                        onCloseAutoFocus={(event) => {
                          if (!leavingRole.current) return
                          leavingRole.current = false
                          event.preventDefault()
                          searchRef.current?.focus({ preventScroll: true })
                        }}
                      >
                        <SelectItem value="editor">편집자</SelectItem>
                        <SelectItem value="viewer">뷰어</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </TableCell>
                <TableCell className="hidden text-xs text-muted-foreground @min-[34rem]:table-cell">
                  {member.activity}
                </TableCell>
              </TableRow>
            )
          })}
          {visible.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={4} className="py-7 text-center">
                <div className="grid justify-items-center gap-2">
                  <SearchX
                    className="size-5 text-muted-foreground"
                    aria-hidden
                  />
                  <p className="text-sm font-semibold">
                    {members.length
                      ? "조건에 맞는 멤버가 없어요"
                      : "아직 멤버가 없어요"}
                  </p>
                  {members.length > 0 && (
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => {
                        setQuery("")
                        setRole("all")
                        searchRef.current?.focus()
                      }}
                    >
                      검색 조건 초기화
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <footer className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-ee-[21px] rounded-es-[21px] border-t border-border/60 bg-muted/30 px-4 py-1.5 @min-[34rem]:px-6">
        <span
          aria-live="polite"
          className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground"
        >
          {selected.length ? (
            <span className="font-semibold text-(--ui-secondary-fg,var(--foreground))">
              {selected.length}명 선택
            </span>
          ) : (
            <>{visible.length}명 표시</>
          )}
        </span>
        {selected.length > 0 ? (
          <div className="ms-auto flex flex-wrap items-center gap-1.5">
            <AlertDialog
              onOpenChange={(open) => {
                if (open)
                  setBulkRole(
                    affected.every((m) => m.role === "viewer")
                      ? "editor"
                      : "viewer"
                  )
              }}
            >
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={saving}
                >
                  역할 변경
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent
                onCloseAutoFocus={(event) => {
                  if (!restore.current) return
                  restore.current = false
                  event.preventDefault()
                  searchRef.current?.focus({ preventScroll: true })
                }}
              >
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    선택한 {affected.length}명의 역할
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    바꿀 역할을 고른 다음 멤버별 변경 내용을 확인하세요.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div
                  className="grid grid-cols-2 gap-2"
                  role="group"
                  aria-label="바꿀 역할"
                >
                  {(["editor", "viewer"] as const).map((option) => (
                    <Button
                      type="button"
                      key={option}
                      aria-pressed={bulkRole === option}
                      variant={bulkRole === option ? "secondary" : "ghost"}
                      onClick={() => setBulkRole(option)}
                    >
                      {bulkRole === option && (
                        <Check
                          aria-hidden
                          className="absolute start-2 size-4"
                        />
                      )}
                      {roleNames[option]}
                    </Button>
                  ))}
                </div>
                <ul className="max-h-[30dvh] divide-y divide-border/60 overflow-auto overscroll-contain text-sm">
                  {affected.map((member) => (
                    <li
                      key={member.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2"
                    >
                      <span className="font-medium wrap-anywhere">
                        {member.name}
                      </span>
                      <span className="text-muted-foreground">
                        {roleNames[member.role]} →{" "}
                        <strong className="font-medium text-foreground">
                          {member.role === bulkRole
                            ? "변경 없음"
                            : roleNames[bulkRole]}
                        </strong>
                      </span>
                    </li>
                  ))}
                </ul>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction
                    disabled={!roleChanges.length || saving}
                    onClick={async () => {
                      if (saving) return
                      restore.current = true
                      setSaving(true)
                      let missed: readonly string[] = []
                      try {
                        missed = onRoleChange
                          ? await onRoleChange(roleChanges, bulkRole)
                          : roleChanges
                              .filter(
                                (m) =>
                                  m.id === demoMembers[2].id &&
                                  !failed.includes(m.id)
                              )
                              .map((m) => m.id)
                      } catch {
                        missed = roleChanges.map((m) => m.id)
                      } finally {
                        setSaving(false)
                      }
                      const changed = roleChanges.filter(
                        (m) => !missed.includes(m.id)
                      )
                      if (changed.length)
                        apply(
                          members.map((m) =>
                            changed.includes(m) ? { ...m, role: bulkRole } : m
                          ),
                          changed.length + "명의 역할을 바꿨어요."
                        )
                      setFailed([...missed])
                      setSelection([...missed])
                    }}
                  >
                    {roleChanges.length
                      ? roleChanges.length + "명 역할 바꾸기"
                      : "변경 없음"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="destructive-soft">
                  <UserMinus className="size-3.5!" aria-hidden /> 내보내기
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent
                onCloseAutoFocus={(event) => {
                  if (!restore.current) return
                  restore.current = false
                  event.preventDefault()
                  searchRef.current?.focus({ preventScroll: true })
                }}
              >
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    선택한 {selected.length}명을 내보낼까요?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    내보낸 멤버는 이 워크스페이스를 이용할 수 없어요.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      restore.current = true
                      apply(
                        members.filter(({ id }) => !selected.includes(id)),
                        selected.length + "명을 내보냈어요."
                      )
                      setSelection([])
                    }}
                  >
                    내보내기
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ) : (
          priorMembers && (
            <Button size="sm" variant="ghost" onClick={undo}>
              <RotateCcw className="size-3.5!" aria-hidden /> 되돌리기
            </Button>
          )
        )}
      </footer>
    </section>
  )
}
