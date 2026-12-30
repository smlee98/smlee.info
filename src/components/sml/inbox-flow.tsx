"use client"

import { useId, useRef, useState } from "react"
import { CheckCheck, FileText, MessageCircle, UsersRound } from "lucide-react"
import { toast } from "sonner"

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
  entry,
  onReadChange,
}: {
  entry?: "navbar" | "section-nav"
  onReadChange?: (ids: readonly string[]) => void
} = {}) {
  const id = useId()
  const [seen, setSeen] = useState<string[]>(["member"])
  const [filter, setFilter] = useState("all")
  const [open, setOpen] = useState("")
  const [undo, setUndo] = useState<string[] | null>(null)
  const allTab = useRef<HTMLButtonElement>(null)
  const tabRef = useRef<HTMLButtonElement>(null)
  const isRead = (entry: string) => seen.includes(entry)
  const count = items.length - seen.length
  function update(next: string[]) {
    setUndo(seen)
    setSeen(next)
    onReadChange?.(next)
  }
  function toggle(key: string, next: boolean) {
    setOpen(next ? key : "")
    if (next) {
      if (!isRead(key)) update([...seen, key])
      return
    }
    if (filter !== "unread" || !isRead(key)) return
    const index = items.findIndex((item) => item.id === key)
    const rest = items.filter((row) => !isRead(row.id))
    const neighbour =
      items.slice(index + 1).find((item) => !isRead(item.id)) ?? rest.at(-1)
    requestAnimationFrame(() => {
      const target = neighbour
        ? document.getElementById(id + "-" + neighbour.id)
        : tabRef.current
      target?.focus()
    })
  }
  return (
    <section
      data-block-preview={entry ?? "inbox"}
      aria-labelledby={id}
      className="mx-auto w-full max-w-[32rem] min-w-0 py-4 [&_button]:min-h-11"
    >
      <header className="flex items-end justify-between gap-3 pb-3">
        <div className="flex flex-wrap items-baseline gap-2">
          <strong className="text-[42px]/none font-semibold tracking-tight text-primary tabular-nums">
            {count}
          </strong>
          <h3 id={id} className="text-[16px]/6 font-medium">
            {count ? "읽지 않은 알림" : "모두 읽었어요"}
          </h3>
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-disabled={!count}
          onClick={() => {
            if (!count) return
            update(items.map((x) => x.id))
            toast.success("모든 알림을 읽었어요.")
            setOpen("")
          }}
          className="px-2 text-sm @max-[17rem]:[&_svg]:hidden"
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
          variant="default"
          className="grid w-full grid-cols-2 rounded-xl bg-muted p-1"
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
          <TabsContent value={value} key={value} className="mt-3">
            {value === "unread" && !count && !open ? (
              <p className="grid min-h-[11rem] place-content-center text-center text-sm text-muted-foreground">
                읽지 않은 알림이 없어요.
              </p>
            ) : (
              <ul
                className="grid gap-1.5"
                aria-label={value === "all" ? "전체 알림" : "읽지 않은 알림"}
              >
                {items
                  .filter(
                    (row) =>
                      value === "all" || !isRead(row.id) || open === row.id
                  )
                  .map(({ id: key, title, detail, time, Icon }) => (
                    <li key={key}>
                      <Collapsible
                        open={open === key}
                        onOpenChange={(next) => toggle(key, next)}
                      >
                        <CollapsibleTrigger
                          id={id + "-" + key}
                          className={
                            "group flex min-h-16 w-full min-w-0 items-start gap-3 rounded-xl px-3 py-3 text-start outline-none hover:bg-muted/55 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset " +
                            (!isRead(key) ? "bg-primary/5" : "")
                          }
                        >
                          <span className="grid size-7 shrink-0 place-items-center text-muted-foreground @max-[17rem]:hidden">
                            <Icon aria-hidden size={14} />
                          </span>
                          <span className="grid min-w-0 flex-1 gap-1">
                            <span className="flex items-start gap-1.5 text-[15px]/6 font-semibold break-keep">
                              {!isRead(key) && (
                                <>
                                  <span
                                    aria-hidden
                                    className="mt-2 size-2 shrink-0 rounded-full bg-(--ui-action,var(--primary))"
                                  />
                                  <span className="sr-only">안 읽음: </span>
                                </>
                              )}
                              {title}
                            </span>
                            {open !== key && (
                              <span className="line-clamp-1 text-sm text-muted-foreground">
                                {detail}
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {time}
                            </span>
                          </span>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="px-3 pb-3 @min-[17rem]:ps-12">
                          <p className="text-sm/6 break-keep text-muted-foreground">
                            {detail}
                          </p>
                          {value === "unread" && isRead(key) && (
                            <span className="mt-2 inline-block text-xs text-muted-foreground">
                              읽음 · 접으면 목록에서 사라져요.
                            </span>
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
      <div role="status" className="sr-only">
        <span>읽지 않은 알림 {count}개</span>
      </div>
      {undo && (
        <footer className="flex min-h-12 flex-wrap items-center justify-end gap-1.5 border-t border-border/65 bg-muted/20 px-4 py-2">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              setSeen(undo)
              onReadChange?.(undo)
              setUndo(null)
              toast.success("읽음 상태를 되돌렸어요.")
              if (filter === "unread")
                tabRef.current?.focus({ preventScroll: true })
              else allTab.current?.focus({ preventScroll: true })
            }}
          >
            되돌리기
          </Button>
        </footer>
      )}
    </section>
  )
}
