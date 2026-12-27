"use client"

import { useId, useRef, useState } from "react"
import { Bell, Check, FileText, Layers3, LayoutGrid } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BottomTab } from "@/components/ui/lab-navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const sections = [
  { value: "overview", label: "개요", Icon: LayoutGrid },
  { value: "docs", label: "문서", Icon: FileText },
  { value: "inbox", label: "알림", Icon: Bell },
] as const
type Section = (typeof sections)[number]["value"]
const documents = ["디자인 가이드", "배포 노트"]
const messages = [
  {
    id: "review",
    title: "문서 검토를 요청했어요",
    detail: "김서아 · 디자인 가이드",
  },
  {
    id: "publish",
    title: "변경 사항을 공유했어요",
    detail: "박유진 · 배포 노트",
  },
]
export default function Example({
  onChange,
}: { onChange?: (section: Section) => void } = {}) {
  const title = useId()
  const summary = useRef<HTMLParagraphElement>(null)
  const [section, setSection] = useState<Section>("overview")
  const viewport = useRef<HTMLDivElement>(null)
  const current = useRef<Section>("overview")
  const destination = useRef<HTMLElement | null>(null)
  const [unread, setUnread] = useState(messages.map((row) => row.id))
  const destinations = sections.map(({ value, label, Icon }) => ({
    value,
    label:
      value === "inbox" && unread.length
        ? label + " · 읽지 않은 알림 " + unread.length + "개"
        : label,
    icon: (
      <span className="relative">
        <Icon
          size={18}
          strokeWidth={value === section ? 2.4 : 1.8}
          className={
            value === section
              ? "text-(--ui-secondary-fg,var(--foreground))"
              : "text-muted-foreground"
          }
        />
        {value === "inbox" && unread.length > 0 && (
          <span className="absolute -end-2.5 -top-2 grid size-3.5 place-items-center rounded-full bg-(--ui-solid,var(--primary)) text-[9px] text-(--ui-action-fg,var(--primary-foreground))">
            {unread.length}
          </span>
        )}
      </span>
    ),
  }))
  function select(next: Section) {
    if (current.current === next) return
    current.current = next
    setSection(next)
    onChange?.(next)
  }
  function navigate(next: string) {
    const root = viewport.current
    const index = sections.findIndex((row) => row.value === next)
    const panel = root?.children[index]
    if (!root || !(panel instanceof HTMLElement)) return
    const reduced =
      root.closest('[data-ui-motion="reduce"]') ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // Passing another panel while moving to a target is not a new selection.
    destination.current =
      reduced || Math.abs(panel.offsetTop - root.scrollTop) < 1 ? null : panel
    select(sections[index].value)
    root.scrollTo({
      top: panel.offsetTop,
      behavior: reduced ? "instant" : "smooth",
    })
  }
  function interrupt() {
    const root = viewport.current
    if (!root || !destination.current) return
    destination.current = null
    root.scrollTo({ top: root.scrollTop, behavior: "instant" })
    readPosition()
  }
  function readPosition() {
    const root = viewport.current
    if (!root) return
    if (
      destination.current &&
      Math.abs(root.scrollTop - destination.current.offsetTop) > 1
    )
      return
    destination.current = null
    const middle = root.scrollTop + root.clientHeight / 2
    const index = Array.from(root.children).findIndex(
      (panel) =>
        panel instanceof HTMLElement &&
        panel.offsetTop + panel.offsetHeight > middle
    )
    const next = sections[index]?.value
    if (!next || current.current === next) return
    if (root.contains(document.activeElement))
      root.focus({ preventScroll: true })
    select(next)
  }
  function panelProps(value: Section) {
    return {
      value,
      forceMount: true as const,
      inert: value !== section,
      tabIndex: -1,
      className: "min-h-full snap-start p-[clamp(0.875rem,4cqw,1.5rem)]",
    }
  }
  return (
    <section
      data-block-preview="section-nav"
      aria-labelledby={title}
      className="studio-block max-w-[50rem] overflow-hidden"
    >
      <Tabs value={section} onValueChange={navigate} className="gap-0">
        <header className="flex flex-wrap items-center gap-3 border-b border-border/65 px-4 py-3 @min-[34rem]:gap-5">
          <h3
            id={title}
            className="flex items-center gap-2 text-sm font-semibold"
          >
            <span className="studio-block-icon grid">
              <Layers3 size={16} aria-hidden />
            </span>
            Studio
            <span className="font-medium text-muted-foreground @min-[30rem]:hidden">
              · {sections.find((item) => item.value === section)?.label}
            </span>
          </h3>
          <TabsList
            variant="line"
            aria-label="섹션"
            className="hidden @min-[30rem]:inline-flex"
          >
            {sections.map(({ value, label, Icon }) => (
              <TabsTrigger
                value={value}
                key={value}
                aria-label={destinations.find((d) => d.value === value)?.label}
              >
                <Icon aria-hidden className="size-3.5" />
                {label}
                {value === "inbox" && unread.length > 0 && (
                  <Badge variant="secondary" aria-hidden>
                    {unread.length}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </header>
        <div
          ref={viewport}
          role="region"
          aria-label="작업실 섹션 내용"
          tabIndex={0}
          className="relative h-60 snap-y snap-mandatory overflow-y-auto overscroll-y-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          onScroll={readPosition}
          onWheelCapture={interrupt}
          onPointerDownCapture={interrupt}
          onKeyDownCapture={interrupt}
        >
          <TabsContent {...panelProps("overview")} aria-label="개요">
            <p className="text-xs font-medium text-muted-foreground">
              작업실 요약
            </p>
            <h4 className="mt-1 text-xl/7 font-semibold tracking-tight break-keep">
              팀에서 진행 중인 작업
            </h4>
            <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-border/65 bg-muted/30 p-3.5 text-sm">
              <span className="min-w-0 font-medium break-keep">
                디자인 시스템 개편
              </span>
              <Badge variant="secondary" className="shrink-0">
                진행 중
              </Badge>
            </div>
            <p className="mt-3 text-xs/5 text-muted-foreground">
              최근 문서 {documents.length}개 ·{" "}
              {unread.length
                ? "읽지 않은 알림 " + unread.length + "개"
                : "읽지 않은 알림이 없어요."}
            </p>
          </TabsContent>
          <TabsContent {...panelProps("docs")} aria-label="문서">
            <h4 className="text-xl/7 font-semibold tracking-tight break-keep">
              최근 문서
            </h4>
            <ul className="mt-3 divide-y divide-border/65">
              {documents.map((doc) => (
                <li key={doc} className="flex items-center gap-2 py-3 text-sm">
                  <FileText
                    size={16}
                    className="text-muted-foreground"
                    aria-hidden
                  />
                  {doc}
                </li>
              ))}
            </ul>
          </TabsContent>
          <TabsContent {...panelProps("inbox")} aria-label="알림">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xl/7 font-semibold tracking-tight break-keep">
                작업실 알림
              </h4>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={!unread.length}
                onClick={() => {
                  summary.current?.focus({ preventScroll: true })
                  setUnread([])
                }}
              >
                <Check aria-hidden />
                모두 읽기
              </Button>
            </div>
            <p
              ref={summary}
              tabIndex={-1}
              role="status"
              className="mt-1 text-xs text-muted-foreground"
            >
              {unread.length
                ? "읽지 않은 알림 " + unread.length + "개"
                : "알림을 모두 읽었어요."}
            </p>
            <ul className="mt-2 divide-y divide-border/65">
              {messages.map(({ id, title, detail }) => (
                <li key={id} className="flex items-center gap-2.5 py-2.5">
                  <span
                    aria-hidden
                    className={
                      "size-1.5 shrink-0 rounded-full " +
                      (unread.includes(id)
                        ? "bg-(--ui-action,var(--primary))"
                        : "bg-transparent")
                    }
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium break-keep">{title}</p>
                    <p className="text-xs text-muted-foreground">{detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </TabsContent>
        </div>
        <div className="border-t border-border/65 bg-muted/20 p-2 @min-[30rem]:hidden">
          <BottomTab
            label="작업실 섹션"
            items={destinations}
            value={section}
            onValueChange={navigate}
          />
        </div>
      </Tabs>
    </section>
  )
}
