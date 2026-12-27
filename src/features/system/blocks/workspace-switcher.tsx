"use client"

import { useId, useRef, useState } from "react"
import {
  ArrowDown,
  Building2,
  ChevronsUpDown,
  Layers3,
  Users,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { filterItems, ListBox } from "@/components/ui/list-box"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export type Workspace = {
  value: string
  label: string
  members: number
  role: string
  disabled?: boolean
}
const samples: Workspace[] = [
  { value: "studio", label: "Studio", members: 8, role: "관리자" },
  { value: "lab", label: "디자인팀", members: 4, role: "편집자" },
  { value: "lab-review", label: "디자인팀 · 리뷰", members: 10, role: "뷰어" },
  { value: "research", label: "제품 리서치", members: 6, role: "뷰어" },
  {
    value: "archive",
    label: "보관한 작업실",
    members: 2,
    role: "접근 제한",
    disabled: true,
  },
]

export default function Example({
  workspaces = samples,
  onSwitch,
}: {
  workspaces?: Workspace[]
  onSwitch?: (workspace: Workspace) => void
} = {}) {
  const title = useId()
  const [selected, setSelected] = useState(
    () => workspaces.find((workspace) => !workspace.disabled)?.value
  )
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState<string>()
  const search = useRef<HTMLInputElement>(null)
  const options = useRef<HTMLDivElement>(null)
  const workspace =
    workspaces.find((item) => item.value === selected && !item.disabled) ??
    workspaces.find((item) => !item.disabled)
  const filtered = filterItems(
    workspaces.map((item) => ({
      ...item,
      description: "팀원 " + item.members + "명 · " + item.role,
    })),
    query
  )
  function show(next: boolean) {
    setOpen(next)
    if (!next) {
      setQuery("")
      setActive(undefined)
    }
  }
  return (
    <section
      data-block-preview="workspace-switcher"
      aria-labelledby={title}
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <div className="studio-block-icon grid">
        <Building2 aria-hidden size={19} />
      </div>
      <h3
        id={title}
        className="mt-4 text-xl/7 font-semibold tracking-tight break-keep"
      >
        작업실 전환
      </h3>
      <p className="mt-1 text-[13px]/5 break-keep text-muted-foreground">
        함께 일할 공간을 선택하세요.
      </p>
      <div className="mt-5 rounded-2xl border border-border/70 bg-muted/25 p-3.5">
        <p className="mb-2 text-xs font-medium text-muted-foreground">
          현재 작업실
        </p>
        <Popover open={open} onOpenChange={show}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              disabled={!workspace}
              aria-label="작업실 선택"
              aria-describedby={workspace ? title + "-active" : undefined}
              className="w-full justify-between border-border bg-card ps-2 pe-2.5"
            >
              <span className="flex min-w-0 items-center gap-2 text-start">
                <Layers3
                  aria-hidden
                  className="text-(--ui-secondary-fg,var(--foreground))"
                />
                <span className="truncate">
                  {workspace?.label ?? "작업실 없음"}
                </span>
              </span>
              <ChevronsUpDown
                aria-hidden
                className="size-3.5 text-muted-foreground"
              />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            aria-label="작업실 선택"
            align="start"
            className="w-(--radix-popover-trigger-width) max-w-[calc(100vw-24px)] min-w-45 gap-2 p-2.5"
            onOpenAutoFocus={(e) => {
              e.preventDefault()
              search.current?.focus()
            }}
          >
            <Input
              ref={search}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(undefined)
              }}
              aria-label="작업실 검색"
              placeholder="작업실 검색"
              onKeyDown={(e) => {
                if (
                  e.key === "ArrowDown" &&
                  !e.nativeEvent.isComposing &&
                  e.keyCode !== 229 &&
                  filtered.length
                ) {
                  e.preventDefault()
                  const list =
                    options.current?.querySelector<HTMLElement>(
                      '[role="listbox"]'
                    )
                  list?.focus()
                  setActive(filtered.find((row) => !row.disabled)?.value)
                }
              }}
            />
            <div ref={options}>
              <ListBox
                highlight={query}
                active={active ?? filtered.find((row) => !row.disabled)?.value}
                onActivate={setActive}
                label="작업실 목록"
                items={filtered}
                value={workspace ? [workspace.value] : []}
                onValueChange={([value]) => {
                  const next = workspaces.find(
                    (row) => row.value === value && !row.disabled
                  )
                  if (!next) return
                  setSelected(value)
                  show(false)
                  if (workspace?.value !== value) onSwitch?.(next)
                }}
              />
            </div>
            <p className="hidden text-xs text-muted-foreground pointer-fine:flex pointer-fine:items-center pointer-fine:gap-1">
              <ArrowDown aria-hidden size={12} />
              목록으로 이동
            </p>
          </PopoverContent>
        </Popover>
        {workspace && (
          <div
            role="status"
            id={title + "-active"}
            className="mt-3 flex flex-wrap items-center justify-between gap-2"
          >
            <span className="sr-only">{workspace.label}</span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Users aria-hidden size={14} />
              팀원 {workspace.members}명
            </span>
            <Badge variant="secondary">{workspace.role}</Badge>
          </div>
        )}
      </div>
    </section>
  )
}
