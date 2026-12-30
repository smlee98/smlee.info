"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import { Archive, ArrowLeft, Ellipsis, Pin, PinOff, Undo2 } from "lucide-react"
import { toast } from "sonner"

import { ChatListView, type ChatEntry } from "@/components/ui/chat-input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Thread } from "@/components/sml/assistant-thread"
import { Button } from "@/components/sml/button"

const initialRows: ChatEntry[] = [
  {
    id: "review",
    title: "디자인 검토",
    excerpt: "내일 리뷰할 시안을 정리했어요.",
    time: "방금",
  },
  {
    id: "launch",
    title: "출시 준비",
    excerpt: "체크리스트를 업데이트했어요.",
    time: "어제",
  },
  {
    id: "feedback",
    title: "사용자 의견",
    excerpt: "이번 주 상담에서 나온 내용이에요.",
    time: "12.20",
  },
  {
    id: "handoff",
    title: "인수인계",
    excerpt: "정리한 문서를 공유했어요.",
    time: "12.19",
  },
  {
    id: "access",
    title: "접근성 검토",
    excerpt: "키보드로 확인한 결과를 공유했어요.",
    time: "12.18",
  },
  {
    id: "workshop",
    title: "워크숍",
    excerpt: "참여 방법을 정리해서 공유했어요.",
    time: "12.17",
  },
  {
    id: "copy",
    title: "안내 문구",
    excerpt: "마지막 리뷰에서 정한 새 문장과 버튼 이름을 공유했어요.",
    time: "12.16",
  },
]
const recent: ChatEntry[] = [
  {
    id: "one",
    title: "제품 출시 준비",
    excerpt: "출시 체크리스트를 정리했어요.",
    time: "2시간 전",
  },
  {
    id: "two",
    title: "고객 피드백 검토",
    excerpt: "이번 달에 많이 나온 의견",
    time: "어제",
    unread: true,
  },
  {
    id: "three",
    title: "문장 다듬기",
    excerpt: "온보딩 첫 화면 카피",
    time: "월요일",
  },
]
export function ConversationWorkspace({
  initial = "inbox",
  onSelect,
  onUpdate,
}: {
  initial?: "inbox" | "assistant" | "chat" | "list"
  onSelect?: (entry: ChatEntry) => void
  onUpdate?: (state: {
    pinned: readonly string[]
    archived: readonly string[]
  }) => void
} = {}) {
  const id = useId()
  const [tab, setTab] = useState("active")
  const [rows, setRows] = useState(initial === "list" ? recent : initialRows)
  const serial = useRef(0)
  const [active, pick] = useState(
    initial === "assistant" || initial === "chat" ? rows[0].id : ""
  )
  const [visited, setVisited] = useState<string[]>(active ? [active] : [])
  const [pinned, pin] = useState<string[]>([])
  const [archived, archive] = useState<string[]>([])
  const [undo, setUndo] = useState("")
  const previous = useRef<{ row: HTMLButtonElement; scroll: number } | null>(
    null
  )
  const detail = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const lists = useRef<HTMLDivElement>(null)
  const item = rows.find((x) => x.id === active)
  const destination = useRef<"open" | "back" | "undo" | null>(null)
  function update(nextPins: string[], nextArchive: string[], message: string) {
    pin(nextPins)
    archive(nextArchive)
    onUpdate?.({ pinned: nextPins, archived: nextArchive })
    toast.success(message)
  }
  function restore(row: ChatEntry) {
    update(
      pinned,
      archived.filter((k) => k !== row.id),
      row.title + " 대화를 복구했어요."
    )
    if (undo === row.id) setUndo("")
    if (active === row.id) pick("")
  }
  function back() {
    destination.current = "back"
    pick("")
  }
  function focusList() {
    lists.current
      ?.querySelector<HTMLInputElement>("input[type=search]")
      ?.focus({ preventScroll: true })
  }
  useLayoutEffect(() => {
    const next = destination.current
    destination.current = null
    if (!next) return
    if (next === "open" || next === "undo") {
      if (detail.current) detail.current.focus()
      else focusList()
      return
    }
    const saved = previous.current
    if (!saved?.row.isConnected) {
      focusList()
      return
    }
    const list = saved.row.closest("ul")
    if (list) list.scrollTop = saved.scroll
    saved.row.focus({ preventScroll: true })
    if (list) {
      const bounds = list.getBoundingClientRect(),
        selected = saved.row.getBoundingClientRect()
      if (selected.top < bounds.top || selected.bottom > bounds.bottom)
        saved.row.scrollIntoView({ block: "nearest" })
    }
  }, [active, undo])
  return (
    <section
      data-block-preview="conversations"
      aria-labelledby={id}
      className="@container grid w-full max-w-2xl min-w-0 gap-3"
    >
      <header className="flex items-center justify-between gap-2.5">
        <div>
          <h3 id={id} className="text-xl font-semibold tracking-tight">
            대화 작업실
          </h3>
        </div>
        {initial === "list" && (
          <Button
            variant="secondary"
            onClick={() => {
              const n = ++serial.current
              setRows((old) => [
                {
                  id: "note-" + n,
                  title: "새 회의록 " + n,
                  excerpt: "공유받은 대화",
                  time: "방금",
                  unread: true,
                },
                ...old,
              ])
            }}
          >
            공유 대화 받기
          </Button>
        )}
      </header>
      <Tabs
        value={tab}
        onValueChange={(next) => {
          setTab(next)
          pick("")
        }}
      >
        <TabsList
          variant="line"
          className="mb-2 w-full rounded-none border-b border-border/65 bg-transparent"
        >
          <TabsTrigger value="active">받은 대화</TabsTrigger>
          <TabsTrigger value="archived">
            보관함{" "}
            <span className="ms-1 text-xs text-muted-foreground">
              {archived.length}
            </span>
          </TabsTrigger>
        </TabsList>
        <div ref={lists}>
          {["active", "archived"].map((group) => (
            <TabsContent key={group} value={group} className="mt-0 min-h-40">
              <div hidden={!!item}>
                <ChatListView
                  onRemove={
                    initial === "list"
                      ? (key) => {
                          setRows((old) => old.filter((row) => row.id !== key))
                          setVisited((old) => old.filter((id) => id !== key))
                        }
                      : undefined
                  }
                  showResultCount
                  items={rows
                    .filter(
                      (r) => archived.includes(r.id) === (group === "archived")
                    )
                    .sort(
                      (a, b) =>
                        Number(pinned.includes(b.id)) -
                        Number(pinned.includes(a.id))
                    )
                    .map((row) => ({
                      ...row,
                      title:
                        (pinned.includes(row.id) ? "고정 · " : "") + row.title,
                    }))}
                  active={active}
                  onSelect={(key) => {
                    const found = rows.find((r) => r.id === key)
                    const row = Array.from(
                      lists.current?.querySelectorAll<HTMLButtonElement>(
                        "[data-chat-id]"
                      ) ?? []
                    ).find((n) => n.dataset.chatId === key)
                    previous.current = row
                      ? { row, scroll: row.closest("ul")?.scrollTop ?? 0 }
                      : null
                    destination.current = "open"
                    pick(key)
                    setVisited((old) =>
                      old.includes(key) ? old : [...old, key]
                    )
                    setRows((old) =>
                      old.map((row) =>
                        row.id === key ? { ...row, unread: false } : row
                      )
                    )
                    if (found) onSelect?.(found)
                  }}
                  className="@max-[16rem]:[&_button>span:last-child:not(:nth-child(2))]:hidden [&_ul]:max-h-[13.25rem]"
                />
              </div>
              {item && (
                <section
                  aria-label="선택한 대화"
                  onKeyDown={(event) => {
                    if (
                      event.key === "Escape" &&
                      !event.defaultPrevented &&
                      event.currentTarget.contains(event.target as Node)
                    ) {
                      event.preventDefault()
                      back()
                    }
                  }}
                  className="min-w-0"
                >
                  <div className="flex min-h-10 items-center gap-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-lg"
                      aria-label="대화 목록으로"
                      onClick={back}
                    >
                      <ArrowLeft aria-hidden />
                    </Button>
                    {pinned.includes(item.id) && (
                      <Pin
                        aria-hidden
                        className="size-3.5 text-muted-foreground"
                      />
                    )}
                    <h4
                      ref={detail}
                      tabIndex={-1}
                      className="min-w-0 flex-1 truncate rounded text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {pinned.includes(item.id) ? "고정 · " : ""}
                      {item.title}
                    </h4>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-lg"
                          aria-label={item.title + " 관리"}
                        >
                          <Ellipsis aria-hidden />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        onCloseAutoFocus={(e) => {
                          if (moved.current) {
                            e.preventDefault()
                            moved.current = false
                            focusList()
                          }
                        }}
                      >
                        {group === "archived" ? (
                          <DropdownMenuItem
                            onSelect={() => {
                              moved.current = true
                              restore(item)
                            }}
                          >
                            <Undo2 aria-hidden />
                            대화 복구
                          </DropdownMenuItem>
                        ) : (
                          <>
                            <DropdownMenuItem
                              onSelect={() => {
                                const old = pinned.includes(item.id)
                                update(
                                  old
                                    ? pinned.filter((x) => x !== item.id)
                                    : [...pinned, item.id],
                                  archived,
                                  old
                                    ? "고정을 해제했어요."
                                    : "대화를 목록 위에 고정했어요."
                                )
                              }}
                            >
                              {pinned.includes(item.id) ? (
                                <>
                                  <PinOff aria-hidden />
                                  고정 해제
                                </>
                              ) : (
                                <>
                                  <Pin aria-hidden />
                                  대화 고정
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => {
                                moved.current = true
                                update(
                                  pinned,
                                  [...archived, item.id],
                                  item.title + " 대화를 보관했어요."
                                )
                                setUndo(item.id)
                                pick("")
                              }}
                            >
                              <Archive aria-hidden />
                              대화 보관
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <p className="my-3 w-fit rounded-2xl rounded-ss-md bg-muted px-3 py-2 text-sm/6 wrap-anywhere">
                    {item.excerpt}
                  </p>
                  <p className="px-1 text-xs text-muted-foreground tabular-nums">
                    {item.time}
                  </p>
                </section>
              )}
            </TabsContent>
          ))}
        </div>
      </Tabs>
      {visited.map((key) => (
        <div hidden={key !== active} key={key}>
          <Thread legacy={initial === "chat" && key === rows[0]?.id} />
        </div>
      ))}
      <footer className="mt-3 flex min-h-9 flex-wrap items-center justify-between gap-1.5 border-t border-border/65 pt-2.5">
        <p role="status" className="text-xs text-muted-foreground">
          {undo
            ? rows.find((row) => row.id === undo)?.title + " · 보관함"
            : tab === "active"
              ? "받은 대화 전체 " + (rows.length - archived.length) + "개"
              : archived.length
                ? "보관한 대화 전체 " + archived.length + "개"
                : "받은 대화에서 대화 보관을 선택해 보세요."}
        </p>
        {undo && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              const row = rows.find((r) => r.id === undo)
              if (row) {
                destination.current = "undo"
                restore(row)
              }
            }}
          >
            되돌리기
          </Button>
        )}
      </footer>
    </section>
  )
}
