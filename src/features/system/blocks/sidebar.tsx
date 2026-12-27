"use client"

import { useEffect, useId, useRef, useState } from "react"
import {
  BookOpen,
  ChevronDown,
  Files,
  Layers3,
  LayoutGrid,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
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
}: { onNavigate?: (page: Page) => void } = {}) {
  const label = useId()
  const [page, setPage] = useState<Page>("overview")
  const [open, setOpen] = useState(true)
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
      data-block-preview="sidebar"
      aria-labelledby={label}
      className="studio-block max-w-[54rem]"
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
          <header className="flex min-h-14 items-center gap-2.5 border-b border-border/65 px-3.5 @min-[32rem]:px-5">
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
                  <DrawerTitle>Studio 탐색</DrawerTitle>
                  <DrawerDescription>볼 메뉴를 선택하세요.</DrawerDescription>
                </DrawerHeader>
                <div className="grid gap-3 px-4 pb-5">{menu()}</div>
              </DrawerContent>
            </Drawer>
            <span className="studio-block-icon grid">
              <Layers3 size={16} aria-hidden />
            </span>
            <span id={label} className="font-semibold">
              Studio
            </span>
          </header>
          <div className="min-h-52 px-4 py-5 @min-[32rem]:p-6">
            <p className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Icon aria-hidden size={14} />
              작업실 / {current.name}
            </p>
            <h3
              className="text-xl/7 font-semibold tracking-tight break-keep"
              aria-live="polite"
            >
              {current.name}
            </h3>
            <p className="mt-1 text-[13px]/5 break-keep text-muted-foreground">
              {current.lead}
            </p>
            <ul className="mt-4 divide-y divide-border/60 rounded-2xl border border-border/70">
              {current.rows.map((row) => (
                <li
                  key={row}
                  className="flex items-center gap-2.5 px-3 py-3 text-[13px] font-medium"
                >
                  <Icon
                    size={14}
                    className="shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <span className="min-w-0 break-keep">{row}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </SidebarProvider>
    </section>
  )
}
