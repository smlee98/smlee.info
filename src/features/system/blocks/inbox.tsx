"use client"

import { useId, useRef, useState } from "react"
import {
  Bell,
  CheckCheck,
  ChevronDown,
  FileText,
  MessageCircle,
  UsersRound,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const items = [
  {
    id: "mention",
    title: "서아님이 나를 언급했어요",
    detail: "디자인 가이드 · 빈 화면의 안내 문구도 함께 확인해 주세요.",
    time: "방금",
    Icon: MessageCircle,
  },
  {
    id: "review",
    title: "문서 검토를 요청받았어요",
    detail: "12월 배포 노트 · 이번 주 금요일까지 검토해 주세요.",
    time: "32분 전",
    Icon: FileText,
  },
  {
    id: "member",
    title: "하린님이 팀에 합류했어요",
    detail: "Studio · 편집자 권한으로 참여했어요.",
    time: "어제",
    Icon: UsersRound,
  },
]

export default function Example({
  onReadChange,
}: { onReadChange?: (ids: readonly string[]) => void } = {}) {
  const id = useId()
  const [seen, setSeen] = useState<string[]>(["member"])
  const [filter, setFilter] = useState("all")
  const [open, setOpen] = useState("")
  const [undo, setUndo] = useState<string[] | null>(null)
  const [info, setInfo] = useState("")
  const allTab = useRef<HTMLButtonElement>(null)
  const tabRef = useRef<HTMLButtonElement>(null)
  const isRead = (entry: string) => seen.includes(entry)
  const count = items.length - seen.length
  function update(next: string[], message: string) {
    setUndo(seen)
    setSeen(next)
    onReadChange?.(next)
    setInfo(message)
  }
  return (
    <section
      data-block-preview="inbox"
      aria-labelledby={id}
      className="studio-block max-w-[26rem] overflow-hidden"
    >
      <header className="flex items-center justify-between gap-2 px-4 pt-4 pb-3 @min-[21rem]:px-5">
        <div className="flex items-center gap-2.5">
          <span className="studio-block-icon grid">
            <Bell aria-hidden size={17} />
          </span>
          <div>
            <p className="text-xs/4 text-muted-foreground">Studio · 팀 활동</p>
            <h3 id={id} className="text-base/5 font-semibold tracking-tight">
              알림함
            </h3>
          </div>
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-disabled={!count}
          onClick={() => {
            if (!count) return
            update(
              items.map((x) => x.id),
              "모든 알림을 읽었어요."
            )
            setOpen("")
          }}
          className="px-2 text-[12px] @max-[17rem]:[&_svg]:hidden"
        >
          <CheckCheck aria-hidden />
          모두 읽기
        </Button>
      </header>
      <Tabs
        value={filter}
        onValueChange={(next) => {
          setFilter(next)
          setOpen("")
        }}
      >
        <TabsList
          variant="line"
          className="w-full justify-start rounded-none border-b border-border/65 bg-transparent px-4 @min-[21rem]:px-5"
        >
          <TabsTrigger value="all" ref={allTab}>
            전체
          </TabsTrigger>
          <TabsTrigger value="unread" ref={tabRef}>
            읽지 않음{" "}
            <Badge variant="secondary" className="ms-1 h-5 px-1.5 tabular-nums">
              {count}
            </Badge>
          </TabsTrigger>
        </TabsList>
        {["all", "unread"].map((value) => (
          <TabsContent
            value={value}
            key={value}
            className="mt-0 min-h-[12rem] px-3 pt-1 @min-[21rem]:px-4"
          >
            {value === "unread" && !count ? (
              <p className="grid min-h-[11rem] place-content-center text-center text-sm text-muted-foreground">
                읽지 않은 알림이 없어요.
              </p>
            ) : (
              <ul
                className="divide-y divide-border/60"
                aria-label={value === "all" ? "전체 알림" : "읽지 않은 알림"}
              >
                {items
                  .filter((row) => value === "all" || !isRead(row.id))
                  .map(({ id: key, title, detail, time, Icon }) => (
                    <li key={key}>
                      <Collapsible
                        open={open === key}
                        onOpenChange={(next) => setOpen(next ? key : "")}
                      >
                        <CollapsibleTrigger
                          id={id + "-" + key}
                          className="group flex min-h-14 w-full min-w-0 items-start gap-2 rounded-lg px-2 py-2.5 text-start outline-none hover:bg-muted/55 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                        >
                          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground @max-[17rem]:hidden">
                            <Icon aria-hidden size={14} />
                          </span>
                          <span className="grid min-w-0 flex-1 gap-0.5">
                            <span className="flex items-start gap-1.5 text-[13px]/5 font-medium break-keep">
                              {!isRead(key) && (
                                <>
                                  <span
                                    aria-hidden
                                    className="mt-2 size-1.5 shrink-0 rounded-full bg-(--ui-action,var(--primary))"
                                  />
                                  <span className="sr-only">안 읽음: </span>
                                </>
                              )}
                              {title}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {time}
                            </span>
                          </span>
                          <ChevronDown
                            aria-hidden
                            className="mt-1 size-3.5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
                          />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="px-2 pb-3 @min-[17rem]:ps-11">
                          <p className="text-xs/5 break-keep text-muted-foreground">
                            {detail}
                          </p>
                          {!isRead(key) && (
                            <Button
                              type="button"
                              variant="tertiary"
                              size="xs"
                              className="mt-2"
                              onClick={() => {
                                update([...seen, key], "읽음으로 표시했어요.")
                                setOpen("")
                                if (filter === "unread")
                                  tabRef.current?.focus({ preventScroll: true })
                                else
                                  document
                                    .getElementById(id + "-" + key)
                                    ?.focus({ preventScroll: true })
                              }}
                            >
                              읽음 표시
                            </Button>
                          )}
                        </CollapsibleContent>
                      </Collapsible>
                    </li>
                  ))}
              </ul>
            )}
          </TabsContent>
        ))}
      </Tabs>
      <footer className="flex min-h-12 flex-wrap items-center justify-between gap-1.5 border-t border-border/65 bg-muted/20 px-4 py-2">
        <span role="status" className="text-xs text-muted-foreground">
          {info || `읽지 않은 알림 ${count}개`}
        </span>
        {undo && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              setSeen(undo)
              onReadChange?.(undo)
              setUndo(null)
              setInfo("읽음 상태를 되돌렸어요.")
              if (filter === "unread")
                tabRef.current?.focus({ preventScroll: true })
              else allTab.current?.focus({ preventScroll: true })
            }}
          >
            되돌리기
          </Button>
        )}
      </footer>
    </section>
  )
}
