"use client"

import { useEffect, useId, useRef, useState } from "react"
import {
  ArrowDown,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  FilePlus2,
  Files,
  FolderOpen,
  Layers3,
  LayoutGrid,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Users,
  UsersRound,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { filterItems, ListBox } from "@/components/ui/list-box"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const groups = [
  {
    label: "작업실",
    items: [
      {
        value: "overview",
        name: "개요",
        Icon: LayoutGrid,
        lead: "최근 작업을 이어가세요.",
        rows: ["디자인 시스템 개편", "12월 배포 노트"],
      },
      {
        value: "documents",
        name: "문서",
        Icon: Files,
        lead: "팀에서 함께 작성하는 문서예요.",
        rows: ["컴포넌트 제작 기준", "작업실 가이드"],
      },
    ],
  },
  {
    label: "팀 리소스",
    items: [
      {
        value: "people",
        name: "멤버",
        Icon: Users,
        lead: "함께 작업하는 팀원이에요.",
        rows: ["김서아 · 소유자", "박유진 · 편집자"],
      },
      {
        value: "guide",
        name: "가이드",
        Icon: BookOpen,
        lead: "팀에서 지키는 작업 규칙이에요.",
        rows: ["새 팀원을 위한 안내", "공유 권한 확인하기"],
      },
    ],
  },
] as const
const destinations = groups.flatMap(
  (group) =>
    [...group.items] as readonly (typeof groups)[number]["items"][number][]
)
type Page = (typeof destinations)[number]["value"]

export default function Example({
  onNavigate,
  entry,
  workspaces = samples,
  onSwitch,
  onRun,
}: {
  onNavigate?: (page: Page) => void
  entry?: "workspace-switcher" | "quick-command" | "app-layout" | "sidebar"
  workspaces?: Workspace[]
  onSwitch?: (workspace: Workspace) => void
  onRun?: (value: CommandValue) => void
} = {}) {
  const label = useId()
  const [page, setPage] = useState<Page>(
    entry === "sidebar" ? "documents" : "overview"
  )
  const [workspace, setWorkspace] = useState(
    workspaces.find((item) => !item.disabled)
  )
  const [history, setHistory] = useState<Record<string, CommandValue[]>>({})
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [writing, setWriting] = useState(false)
  const [selection, setSelection] = useState("")
  const key = workspace?.value ?? ""
  const name = workspace?.label ?? "작업실 없음"
  const recent = history[key] ?? []
  const resources = (page: Page): readonly string[] =>
    !workspace
      ? []
      : key === "studio"
        ? (destinations.find((item) => item.value === page)?.rows ?? [])
        : page === "people"
          ? [name + " · " + workspace.role, "팀원 " + workspace.members + "명"]
          : page === "guide"
            ? [name + " 공유 기준", name + " 작업 규칙"]
            : page === "documents"
              ? [name + " 회의록", name + " 작업 기록"]
              : [name + " 진행 중인 작업", name + " 주간 보고서"]
  const allRows = destinations.flatMap((row) => resources(row.value))
  const [open, setOpen] = useState(entry !== "sidebar")
  const [drawer, setDrawer] = useState(false)
  const mobileTrigger = useRef<HTMLButtonElement>(null)
  const desktopTrigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const button = mobileTrigger.current
    if (!drawer || !button) return
    // Track the panel, not the window: a preview column can resize on its own.
    const observer = new ResizeObserver(() => {
      if (!button.getClientRects().length) setDrawer(false)
    })
    observer.observe(button)
    return () => observer.disconnect()
  }, [drawer])
  const [hidden, setHidden] = useState<string[]>([])
  const current =
    destinations.find((item) => item.value === page) ?? destinations[0]
  const { Icon } = current
  function navigate(next: Page) {
    setPage(next)
    setWriting(false)
    setSelection("")
    setDrawer(false)
    const selectedGroup = groups.find((group) =>
      group.items.some((item) => item.value === next)
    )
    if (selectedGroup)
      setHidden((previous) =>
        previous.filter((item) => item !== selectedGroup.label)
      )
    onNavigate?.(next)
  }

  function menu(rail = false) {
    return groups.map((group) => {
      const collapsed = !rail && hidden.includes(group.label)
      return (
        <div key={group.label} className="group/nav-section min-w-0">
          {!rail && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                setHidden((previous) =>
                  collapsed
                    ? previous.filter((key) => key !== group.label)
                    : [...previous, group.label]
                )
              }
              aria-expanded={!collapsed}
              className="mb-1 w-full justify-between px-2 text-xs text-muted-foreground"
            >
              <span>{group.label}</span>
              <ChevronDown
                aria-hidden
                className={
                  "size-3 transition-transform motion-reduce:transition-none " +
                  (collapsed ? "-rotate-90" : "")
                }
              />
            </Button>
          )}
          {!collapsed && (
            <SidebarMenu aria-label={group.label} className="gap-1">
              {group.items.map(({ value, name, Icon }) => {
                const choice = (
                  <SidebarMenuButton
                    type="button"
                    isActive={page === value}
                    aria-current={page === value ? "page" : undefined}
                    aria-label={name}
                    onClick={() => navigate(value)}
                    className={
                      rail
                        ? "mx-auto size-9 justify-center px-0"
                        : "min-h-9 gap-2.5"
                    }
                  >
                    <Icon aria-hidden />
                    {!rail && <span>{name}</span>}
                  </SidebarMenuButton>
                )
                return (
                  <SidebarMenuItem key={value}>
                    {rail ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{choice}</TooltipTrigger>
                        <TooltipContent side="right">{name}</TooltipContent>
                      </Tooltip>
                    ) : (
                      choice
                    )}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          )}
        </div>
      )
    })
  }

  return (
    <section
      data-block-preview={entry ?? "sidebar"}
      aria-labelledby={label}
      className="mx-auto w-full max-w-[54rem] min-w-0 [&_button]:min-h-11"
    >
      <SidebarProvider
        open={open}
        keyboardShortcut={false}
        persistOpenState={false}
        className="flex min-h-0 overflow-hidden rounded-[inherit]"
      >
        <aside
          className={
            "hidden shrink-0 flex-col border-e border-border/70 bg-muted/25 motion-safe:transition-[width] motion-safe:duration-200 @min-[32rem]:flex " +
            (open ? "w-44" : "w-14")
          }
          data-rail={open ? "expanded" : "collapsed"}
        >
          <Sidebar
            collapsible="none"
            className="w-full bg-transparent text-card-foreground"
          >
            <SidebarContent className="gap-3 p-2.5">
              <TooltipProvider>{menu(!open)}</TooltipProvider>
            </SidebarContent>
          </Sidebar>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="flex min-h-14 items-center gap-1 border-b border-border/65 px-3.5 @min-[32rem]:px-5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="hidden @min-[32rem]:inline-flex"
              ref={desktopTrigger}
              aria-label={open ? "사이드바 접기" : "사이드바 펼치기"}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? (
                <PanelLeftClose aria-hidden />
              ) : (
                <PanelLeftOpen aria-hidden />
              )}
            </Button>
            <Drawer open={drawer} onOpenChange={setDrawer}>
              <DrawerTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  ref={mobileTrigger}
                  aria-label="사이드바 열기"
                  size="icon-sm"
                  className="@min-[32rem]:hidden"
                >
                  <Menu aria-hidden />
                </Button>
              </DrawerTrigger>
              <DrawerContent
                onCloseAutoFocus={(event) => {
                  if (desktopTrigger.current?.getClientRects().length) {
                    event.preventDefault()
                    desktopTrigger.current.focus({ preventScroll: true })
                  }
                }}
              >
                <DrawerHeader>
                  <DrawerTitle>{name} 탐색</DrawerTitle>
                  <DrawerDescription>볼 메뉴를 선택하세요.</DrawerDescription>
                </DrawerHeader>
                <div className="grid gap-3 px-4 pb-5">{menu()}</div>
              </DrawerContent>
            </Drawer>
            <span id={label} className="sr-only">
              {name}
            </span>
            <WorkspacePicker
              workspaces={workspaces}
              onSwitch={(next) => {
                setWorkspace(next)
                setSelection("")
                setWriting(false)
                onSwitch?.(next)
              }}
            />
            <QuickCommand
              key={key}
              workspace={name}
              rows={allRows}
              recent={recent}
              onSearch={(row) => {
                const view = destinations.find((item) =>
                  resources(item.value).includes(row)
                )
                if (view) navigate(view.value)
                setSelection(row)
              }}
              onRun={(item) => {
                setHistory({
                  ...history,
                  [key]: [item, ...recent.filter((id) => id !== item)].slice(
                    0,
                    3
                  ),
                })
                navigate(
                  item === "team"
                    ? "people"
                    : item === "overview"
                      ? "overview"
                      : "documents"
                )
                setWriting(item === "draft")
                onRun?.(item)
              }}
            />
          </header>
          <div className="min-h-52 px-2 py-4 @min-[32rem]:p-6">
            <p className="mb-1 flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <Icon aria-hidden size={14} />
              {name} / {current.name}
            </p>
            <h3
              className="text-[24px]/8 font-semibold tracking-tight break-keep"
              aria-live="polite"
            >
              {current.name}
            </h3>
            <p className="mt-1 text-sm/6 break-keep text-muted-foreground">
              {page === "overview"
                ? "최근 작업 " + resources(page).length + "개"
                : current.lead}
            </p>
            {writing && (
              <label className="mt-3 grid gap-2 text-sm font-medium">
                새 초안
                <textarea
                  className="min-h-24 rounded-xl bg-muted p-3"
                  value={drafts[key] ?? ""}
                  onChange={(e) =>
                    setDrafts({ ...drafts, [key]: e.target.value })
                  }
                />
              </label>
            )}
            {selection && (
              <p
                className="mt-4 border-l-2 border-primary ps-3 text-sm"
                role="status"
              >
                {selection} · {name}
              </p>
            )}
            <ul className="mt-4 divide-y divide-border/60">
              {resources(page).map((row, index) => (
                <li
                  key={row}
                  className="flex items-center gap-3 py-2 text-[15px] font-medium"
                >
                  <Icon
                    size={14}
                    className="shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <button
                    className="flex min-w-0 flex-1 items-center justify-between gap-2 text-start wrap-anywhere ring-ring focus-visible:ring-2 aria-pressed:text-primary"
                    aria-pressed={selection === row}
                    onClick={() => setSelection(row)}
                  >
                    <span className="grid gap-1">
                      <span>{row}</span>
                      <span className="text-xs text-muted-foreground">
                        {page === "overview"
                          ? index === 0
                            ? "수정 2시간 전"
                            : "어제 수정"
                          : page === "documents"
                            ? "문서"
                            : page === "people"
                              ? "팀원"
                              : "작업실 가이드"}
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </SidebarProvider>
    </section>
  )
}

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

function WorkspacePicker({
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
    <div className="min-w-0 flex-1">
      <Popover open={open} onOpenChange={show}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            disabled={!workspace}
            aria-label="작업실 선택"
            aria-describedby={workspace ? title + "-active" : undefined}
            className="min-h-11 w-full justify-between gap-2 px-2 py-2"
          >
            <span className="flex min-w-0 items-center gap-3 text-start">
              <Layers3
                aria-hidden
                className="text-(--ui-secondary-fg,var(--foreground))"
              />
              <span className="grid min-w-0 gap-0.5">
                <span className="truncate text-base font-semibold">
                  {workspace?.label ?? "작업실 없음"}
                </span>
                {workspace && (
                  <span className="sr-only">
                    <span>팀원 {workspace.members}명</span>
                    <span>· {workspace.role}</span>
                  </span>
                )}
              </span>
            </span>
            <ChevronsUpDown aria-hidden className="size-4 text-foreground" />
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
      <p id={title + "-active"} role="status" className="sr-only">
        {workspace && (
          <>
            {workspace.label} · <span>팀원 {workspace.members}명</span> ·{" "}
            {workspace.role}
          </>
        )}
      </p>
    </div>
  )
}

const commands = [
  {
    value: "overview",
    shortcut: "1",
    label: "대시보드 열기",
    group: "이동",
    hint: "팀 활동을 확인하는 화면이에요.",
    Icon: LayoutGrid,
  },
  {
    value: "project",
    shortcut: "2",
    label: "프로젝트 열기",
    group: "이동",
    hint: "진행 중인 프로젝트를 확인하는 화면이에요.",
    Icon: FolderOpen,
  },
  {
    value: "draft",
    shortcut: "3",
    label: "새 초안 만들기",
    group: "작업",
    hint: "새 초안을 작성하는 화면이에요.",
    Icon: FilePlus2,
  },
  {
    value: "team",
    shortcut: "4",
    label: "팀 설정 열기",
    group: "작업",
    hint: "팀원과 권한을 관리하는 화면이에요.",
    Icon: UsersRound,
  },
] as const
type CommandValue = (typeof commands)[number]["value"]

function QuickCommand({
  onRun,
  workspace,
  rows,
  recent,
  onSearch,
}: {
  onRun?: (value: CommandValue) => void
  workspace: string
  rows: string[]
  recent: CommandValue[]
  onSearch: (row: string) => void
}) {
  const label = useId()
  const [open, setOpen] = useState(false)

  const ran = useRef(false)
  function show(next: boolean) {
    if (next) ran.current = false
    setOpen(next)
  }
  function run(value: CommandValue) {
    if (ran.current) return
    ran.current = true

    setOpen(false)
    onRun?.(value)
  }

  return (
    <div
      className="shrink-0"
      onKeyDown={(e) => {
        if (
          e.defaultPrevented ||
          e.repeat ||
          e.shiftKey ||
          e.keyCode === 229 ||
          open ||
          !e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          e.nativeEvent.isComposing ||
          e.key.toLowerCase() !== "k"
        )
          return
        if (
          e.target instanceof HTMLElement &&
          !e.currentTarget.contains(e.target)
        )
          return
        e.preventDefault()
        show(true)
      }}
    >
      <h3 id={label} className="sr-only">
        빠른 명령
      </h3>
      <Dialog open={open} onOpenChange={show}>
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            aria-label="명령 찾기"
            aria-keyshortcuts="Alt+K"
            className="min-h-11 justify-between gap-2 px-2"
          >
            <span className="flex items-center gap-2">
              <Search aria-hidden />
              <span className="hidden @min-[25rem]:inline">명령 찾기</span>
            </span>
            <KbdGroup className="hidden @min-[38rem]:inline-flex">
              <Kbd>Alt</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </Button>
        </DialogTrigger>
        <DialogContent className="gap-3 p-4">
          <DialogTitle className="pe-7">{workspace} · 빠른 명령</DialogTitle>
          <DialogDescription className="sr-only">
            검색하거나 방향키로 이동하세요.
          </DialogDescription>
          <Command
            label="명령 검색"
            className="rounded-xl border border-border/65"
            onKeyDownCapture={(e) => {
              if (
                e.nativeEvent.isComposing ||
                e.keyCode === 229 ||
                (e.repeat && e.key === "Enter")
              ) {
                e.stopPropagation()
                return
              }
              if (
                !e.altKey ||
                e.metaKey ||
                e.ctrlKey ||
                e.shiftKey ||
                !/^[1-4]$/.test(e.key)
              )
                return
              const option = e.currentTarget.querySelector<HTMLElement>(
                '[data-shortcut="' + e.key + '"]'
              )
              if (!option?.getClientRects().length) return
              e.preventDefault()
              if (!e.repeat) option.click()
            }}
          >
            <CommandInput placeholder="명령 또는 페이지 이름" />
            <CommandList>
              {recent.length > 0 && (
                <CommandGroup heading="최근 명령">
                  {recent.map((key) => {
                    const command = commands.find((item) => item.value === key)!
                    return (
                      <CommandItem
                        key={key}
                        value={"최근 " + command.label}
                        onSelect={() => run(key)}
                      >
                        {command.label}
                      </CommandItem>
                    )
                  })}
                </CommandGroup>
              )}
              <CommandGroup heading="자료">
                {rows.map((row) => (
                  <CommandItem
                    key={row}
                    value={row}
                    onSelect={() => {
                      setOpen(false)
                      onSearch(row)
                    }}
                  >
                    {row}
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandEmpty>일치하는 명령이 없어요.</CommandEmpty>
              {["이동", "작업"].map((group) => (
                <CommandGroup key={group} heading={group}>
                  {commands
                    .filter((row) => row.group === group)
                    .map(({ value, label, Icon, shortcut }) => (
                      <CommandItem
                        key={value}
                        value={label}
                        data-shortcut={shortcut}
                        aria-keyshortcuts={"Alt+" + shortcut}
                        onSelect={() => run(value)}
                      >
                        <Icon aria-hidden />
                        <span className="min-w-0 break-keep">{label}</span>
                        <CommandShortcut
                          aria-hidden
                          className="ms-auto inline-flex shrink-0 gap-1 tracking-normal"
                        >
                          <Kbd>Alt</Kbd>
                          <Kbd>{shortcut}</Kbd>
                        </CommandShortcut>
                      </CommandItem>
                    ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </div>
  )
}
