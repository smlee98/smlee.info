"use client"

import { useId, useRef, useState } from "react"
import {
  Archive,
  Ellipsis,
  MessagesSquare,
  Pin,
  PinOff,
  Undo2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { ChatListView, type ChatEntry } from "@/components/ui/chat-input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const rows: ChatEntry[] = [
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
]
export default function Example({
  onSelect,
  onUpdate,
}: {
  onSelect?: (entry: ChatEntry) => void
  onUpdate?: (state: {
    pinned: readonly string[]
    archived: readonly string[]
  }) => void
} = {}) {
  const id = useId()
  const [tab, setTab] = useState("active")
  const [active, pick] = useState("")
  const [pinned, pin] = useState<string[]>([])
  const [archived, archive] = useState<string[]>([])
  const [undo, setUndo] = useState("")
  const [notice, setNotice] = useState("")
  const moved = useRef(false)
  const lists = useRef<HTMLDivElement>(null)
  const item = rows.find((x) => x.id === active)
  function update(nextPins: string[], nextArchive: string[], message: string) {
    pin(nextPins)
    archive(nextArchive)
    onUpdate?.({ pinned: nextPins, archived: nextArchive })
    setNotice(message)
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
  function focusList() {
    lists.current
      ?.querySelector<HTMLInputElement>("input[type=search]")
      ?.focus({ preventScroll: true })
  }
  return (
    <section
      data-block-preview="conversations"
      aria-labelledby={id}
      className="studio-block max-w-[26rem] p-4 @min-[21rem]:p-5"
    >
      <header className="mb-3 flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <MessagesSquare aria-hidden size={17} />
        </span>
        <div>
          <p className="text-xs/4 text-muted-foreground">Studio · 메시지</p>
          <h3 id={id} className="text-base/5 font-semibold tracking-tight">
            대화 찾기
          </h3>
        </div>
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
              <ChatListView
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
                  pick(key)
                  if (found) onSelect?.(found)
                }}
                className="@max-[16rem]:[&_button>span:last-child:not(:nth-child(2))]:hidden"
              />
              {item && (
                <div className="mt-2 flex min-h-11 items-center gap-1.5 rounded-xl border border-border/65 bg-muted/35 px-3 py-1.5">
                  {pinned.includes(item.id) && (
                    <Pin
                      aria-hidden
                      className="size-3.5 text-muted-foreground"
                    />
                  )}
                  <span className="min-w-0 flex-1 truncate text-xs font-medium">
                    {item.title}
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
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
              )}
            </TabsContent>
          ))}
        </div>
      </Tabs>
      <footer className="mt-3 flex min-h-9 flex-wrap items-center justify-between gap-1.5 border-t border-border/65 pt-2.5">
        <p role="status" className="text-xs text-muted-foreground">
          {notice || "대화를 선택해 고정하거나 보관하세요."}
        </p>
        {undo && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              const row = rows.find((r) => r.id === undo)
              if (row) {
                restore(row)
                focusList()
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
