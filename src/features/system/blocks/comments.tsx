"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { CornerDownRight, MessageSquareText, Send } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { EmojiReactionButton } from "@/components/ui/emoji-reaction-button"
import { Textarea } from "@/components/ui/textarea"

export type ThreadComment = {
  id: number
  body: string
  name: string
  time: string
  parent?: number
  mine?: boolean
}
const start: ThreadComment[] = [
  {
    id: 1,
    body: "모바일에서 버튼이 키보드에 가려지지 않는지 봐 주세요.",
    name: "김서아",
    time: "18분 전",
  },
  {
    id: 2,
    body: "320px에서도 눌러 볼 수 있어요. 캡처를 추가할게요.",
    name: "이유진",
    time: "5분 전",
    parent: 1,
  },
]
export function CommentBody({
  row,
}: {
  row: Pick<ThreadComment, "name" | "body" | "time">
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-2 text-xs">
        <strong className="font-semibold">{row.name}</strong>
        <span className="text-xs/4 text-muted-foreground">{row.time}</span>
      </div>
      <p className="mt-0.5 text-[15px]/6 wrap-anywhere break-keep whitespace-pre-wrap">
        {row.body}
      </p>
    </>
  )
}

export default function Example({
  onPost,
  onEdit,
}: {
  onPost?: (comment: ThreadComment) => void | Promise<void>
  onEdit?: (comment: ThreadComment) => void | Promise<void>
} = {}) {
  const id = useId()
  const seq = useRef(3)
  const [rows, setRows] = useState(start)
  const [folded, setFolded] = useState(false)
  const cursor = useRef(0)
  const [draft, setDraft] = useState("")
  const [editing, edit] = useState<number>()
  const [parent, reply] = useState<number>()
  const [error, setError] = useState("")
  const { pending, run } = useSingleRequest()
  const input = useRef<HTMLTextAreaElement>(null)
  const thread = useRef<HTMLOListElement>(null)
  const origin = useRef<HTMLButtonElement | null>(null)
  const previous = useRef("")
  const replyTo = rows.find((r) => r.id === parent)
  function clear(restore = false, resultId?: number) {
    const trigger = origin.current
    setDraft(restore ? previous.current : "")
    edit(undefined)
    reply(undefined)
    setError("")
    origin.current = null
    previous.current = ""
    requestAnimationFrame(() => {
      if (resultId !== undefined && thread.current) {
        const panel = thread.current
        const row = panel.querySelector('[data-comment-id="' + resultId + '"]')
        if (row) {
          const offset =
            row.getBoundingClientRect().bottom -
            panel.getBoundingClientRect().bottom
          if (offset > 0) panel.scrollTop += offset + 8
        }
      }
      if (resultId === undefined && trigger?.isConnected) trigger.focus()
      else if (
        document.activeElement === document.body ||
        input.current?.form?.contains(document.activeElement)
      )
        input.current?.focus()
    })
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = draft.trim()
    if (pending) return
    if (!body) {
      setError("댓글 내용을 입력해 주세요.")
      input.current?.focus()
      return
    }
    setError("")
    const existing = rows.find((r) => r.id === editing)
    const next: ThreadComment = existing
      ? { ...existing, body, time: "수정됨" }
      : {
          id: seq.current++,
          name: "나",
          time: "방금",
          body,
          mine: true,
          parent,
        }
    const result = await run(() => (existing ? onEdit?.(next) : onPost?.(next)))
    if (!result) return
    if (!result.ok) {
      setError("댓글을 저장하지 못했어요. 다시 시도해 주세요.")
      return
    }
    setRows((current) =>
      existing
        ? current.map((item) => (item.id === next.id ? next : item))
        : [...current, next]
    )
    toast.success(
      existing
        ? "댓글을 수정했어요."
        : parent
          ? "답글을 남겼어요."
          : "댓글을 남겼어요."
    )
    clear(!!existing || parent !== undefined, next.id)
  }
  const sorted = rows
    .filter((item) => item.parent === undefined)
    .flatMap((item) => [item, ...rows.filter((r) => r.parent === item.id)])
  return (
    <section
      aria-labelledby={id}
      data-block-preview="comments"
      className="mx-auto flex w-full max-w-[34rem] min-w-0 flex-col py-4 [&_button]:min-h-11"
    >
      <header className="flex items-center gap-2.5 border-b border-border/65 pb-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-700 dark:text-violet-300">
          <MessageSquareText aria-hidden size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={id} className="text-xl/7 font-semibold tracking-tight">
            배포 전 체크리스트
          </h3>
          <p className="text-xs/4 text-muted-foreground">
            문서 댓글 · {rows.length}개
          </p>
        </div>
      </header>
      <Button
        className="self-start"
        variant="ghost"
        aria-expanded={!folded}
        onClick={() => {
          if (!folded) cursor.current = input.current?.selectionStart ?? 0
          setFolded(!folded)
          if (folded)
            requestAnimationFrame(() => {
              input.current?.focus()
              input.current?.setSelectionRange(cursor.current, cursor.current)
            })
        }}
      >
        {folded ? "대화 펼치기" : "대화 접기"}
      </Button>
      <ol
        data-folded={folded}
        ref={thread}
        className="flex max-h-[21rem] flex-1 flex-col gap-3 overflow-auto py-3 pe-1 data-[folded=true]:hidden"
        aria-label="댓글과 답글"
      >
        {sorted.map((row) => (
          <li
            key={row.id}
            data-comment-id={row.id}
            className={
              row.parent
                ? "border-s border-border/70 ps-2 @min-[19rem]:ms-6 @min-[19rem]:ps-3"
                : undefined
            }
          >
            <article
              className="flex items-start gap-2"
              style={
                row.parent
                  ? {
                      borderLeft: "2px solid var(--primary)",
                      paddingLeft: "1rem",
                    }
                  : undefined
              }
            >
              <Avatar
                size="sm"
                aria-hidden
                className={row.parent ? "@max-[15rem]:hidden" : undefined}
              >
                <AvatarFallback
                  className={
                    row.mine
                      ? "bg-violet-500/10 text-violet-700 dark:text-violet-300"
                      : undefined
                  }
                >
                  {row.name.slice(-2)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <CommentBody row={row} />
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  <EmojiReactionButton
                    aria-label={row.name + " 댓글에 좋아요"}
                    emoji="👍"
                    count={row.id === 1 ? 2 : 0}
                  />
                  {!row.parent && (
                    <Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      aria-label={row.name + " 댓글에 답글"}
                      disabled={
                        pending || parent !== undefined || editing !== undefined
                      }
                      onClick={(e) => {
                        origin.current = e.currentTarget
                        if (editing === undefined && parent === undefined)
                          previous.current = draft
                        reply(row.id)
                        edit(undefined)
                        setDraft("")
                        setError("")
                        input.current?.focus()
                      }}
                    >
                      <CornerDownRight aria-hidden />
                      답글
                    </Button>
                  )}
                  {row.mine && (
                    <Button
                      type="button"
                      aria-label={row.body + " 수정"}
                      size="xs"
                      variant="ghost"
                      disabled={
                        pending || parent !== undefined || editing !== undefined
                      }
                      onClick={(e) => {
                        origin.current = e.currentTarget
                        if (editing === undefined && parent === undefined)
                          previous.current = draft
                        edit(row.id)
                        reply(undefined)
                        setDraft(row.body)
                        setError("")
                        input.current?.focus()
                      }}
                    >
                      수정
                    </Button>
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ol>
      <form
        onSubmit={submit}
        className="mt-1 grid gap-2 border-t border-border/65 pt-3"
      >
        {(editing !== undefined || replyTo) && (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/65 ps-2.5 text-xs">
            <span
              id={id + "-context"}
              className="grid min-w-0 gap-0.5 py-1.5 font-medium"
            >
              {editing !== undefined
                ? "댓글 수정 중"
                : replyTo?.name + "님에게 답글"}
              {replyTo && (
                <span className="truncate font-normal text-muted-foreground">
                  {replyTo.body}
                </span>
              )}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={pending}
              onClick={() => clear(true)}
            >
              취소
            </Button>
          </div>
        )}
        <Textarea
          ref={input}
          aria-label="댓글 내용"
          placeholder="댓글을 남겨 보세요"
          value={draft}
          maxLength={500}
          readOnly={pending}
          aria-invalid={!!error}
          aria-describedby={
            [
              editing !== undefined || replyTo ? id + "-context" : null,
              error ? id + "-error" : null,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
          onChange={(e) => {
            setDraft(e.currentTarget.value)
            setError("")
          }}
          className="max-h-36 min-h-16 resize-y text-[15px]"
        />
        {error && (
          <p
            role="alert"
            id={id + "-error"}
            className="text-xs text-destructive"
          >
            {error}
          </p>
        )}
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
          <p aria-hidden className="text-xs text-muted-foreground tabular-nums">
            {draft.length}/500
          </p>
          <Button type="submit" size="sm" loading={pending}>
            <Send aria-hidden size={13} />
            {editing !== undefined
              ? "수정 저장"
              : parent
                ? "답글 남기기"
                : "댓글 남기기"}
          </Button>
        </div>
      </form>
    </section>
  )
}
