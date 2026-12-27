"use client"

import { useRef } from "react"
import { ArrowRight, History, MessageCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"

import { CommentBody } from "../blocks/comments"
import { RevisionLabel } from "../blocks/history"
import { dayName, owners, reviewId } from "./data"
import { DraftEditor, status } from "./draft"
import { dirty, laneName, versionOf, type Owner, type Task } from "./model"
import type { Studio } from "./use-studio"

function TaskDetail({ studio, task }: { studio: Studio; task: Task }) {
  const { state, dispatch, navigate } = studio
  const doc = state.document
  const { id } = task
  const history = state.events.filter((e) => e.taskId === id).reverse()
  const input = useRef<HTMLTextAreaElement>(null)
  const canRequest = doc.phase === "editing" && !dirty(doc)
  const returned = history.find((e) => e.kind === "reject")
  return (
    <>
      <SheetHeader className="shrink-0 space-y-1 border-b border-border/60 px-5 pe-12 pt-5 pb-4">
        <SheetTitle className="wrap-anywhere">{task.label}</SheetTitle>
        <SheetDescription>
          {laneName(task.lane)} · {dayName(task.day)} 작업
        </SheetDescription>
      </SheetHeader>
      <div className="grid min-h-0 min-w-0 flex-1 content-start gap-6 overflow-y-auto overscroll-contain px-5 pt-5 pb-8">
        <div className="space-y-4">
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-2 text-[13px]">
            <dt className="text-muted-foreground">담당자</dt>
            <dd>
              <Select
                value={task.owner}
                onValueChange={(owner) =>
                  dispatch({ type: "assign", id, owner: owner as Owner })
                }
              >
                <SelectTrigger aria-label="담당자" size="sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {owners.map((owner) => (
                    <SelectItem value={owner} key={owner}>
                      {owner}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </dd>
            <dt className="text-muted-foreground">마감일</dt>
            <dd>{dayName(task.due)}</dd>
          </dl>
          <p className="text-sm/6 break-keep">{task.context}</p>
        </div>
        {id === reviewId && (
          <div className="grid min-w-0 gap-3 border-t border-border/70 pt-5">
            {doc.phase === "returned" && returned && (
              <p className="rounded-xl bg-muted p-3 text-[13px] wrap-anywhere">
                수정 요청 · {returned.detail}
              </p>
            )}
            <DraftEditor studio={studio} />
            <Button
              type="button"
              className="w-full"
              onClick={() => {
                if (canRequest)
                  dispatch({
                    type: "request",
                    taskId: id,
                    version: versionOf(doc),
                  })
                navigate("scenario-assistant", { item: id })
              }}
            >
              {canRequest
                ? "승인 요청하고 검토하기"
                : doc.phase === "complete"
                  ? "반영 결과 보기"
                  : "어시스턴트에서 보기"}
              <ArrowRight aria-hidden />
            </Button>
            <p className="text-xs/5 text-muted-foreground">
              {status[doc.phase]} ·{" "}
              {canRequest
                ? "승인을 요청하면 진행 중으로 옮겨요."
                : "회원가입 안내 · 시연용 문서"}
            </p>
          </div>
        )}
        <div className="space-y-3 border-t border-border/70 pt-5">
          <h3 className="flex items-center gap-2 font-semibold">
            <MessageCircle className="size-4" aria-hidden />
            댓글 {task.comments.length}
          </h3>
          <ol
            aria-live="polite"
            aria-relevant="additions"
            className="space-y-3"
          >
            {task.comments.map((comment, i) => (
              <li key={i}>
                <CommentBody
                  row={{
                    ...comment,
                    time: i === 0 && id === reviewId ? "12.22" : "이번 시연",
                  }}
                />
              </li>
            ))}
          </ol>
          <form
            className="grid gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!task.comment.trim()) return
              dispatch({ type: "post", id })
              input.current?.focus()
            }}
          >
            <Textarea
              ref={input}
              aria-label="댓글"
              rows={2}
              maxLength={400}
              placeholder="검토할 내용을 남겨 주세요"
              value={task.comment}
              onChange={(e) =>
                dispatch({ type: "comment", id, text: e.target.value })
              }
            />
            <Button
              type="submit"
              className="justify-self-end"
              variant="secondary"
              size="sm"
              disabled={!task.comment.trim()}
            >
              댓글 남기기
            </Button>
          </form>
        </div>
        <div className="space-y-3 border-t border-border/70 pt-5">
          <h3 className="flex items-center gap-2 font-semibold">
            <History className="size-4" aria-hidden />
            작업 이력
          </h3>
          <ol aria-label="작업 이력" className="grid gap-4">
            {history.map((entry, i) => (
              <li
                key={history.length - i}
                className="flex items-start gap-2 text-[13px] wrap-anywhere"
              >
                <RevisionLabel
                  row={{
                    who: owners[0],
                    date: entry.detail,
                    title:
                      entry.title +
                      (entry.version ? " · v" + entry.version : ""),
                  }}
                />
              </li>
            ))}
            <li className="text-[13px] text-muted-foreground">
              {dayName(task.day)} · 작업 등록
            </li>
          </ol>
        </div>
      </div>
    </>
  )
}
export function TaskSheet({
  studio,
  restore,
  outsideFilter,
}: {
  outsideFilter: boolean
  studio: Studio
  restore: () => void
}) {
  const { selected, go } = studio
  return (
    <Sheet
      open={!!selected}
      onOpenChange={(open) => {
        if (!open)
          go({
            item: null,
            lane: selected?.lane ?? null,
            ...(outsideFilter ? { scope: "all", filter: null } : {}),
          })
      }}
    >
      <SheetContent
        className="gap-0 overflow-hidden data-[side=right]:w-full data-[side=right]:rounded-s-none data-[side=right]:sm:max-w-md data-[side=right]:sm:rounded-s-3xl"
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          restore()
        }}
      >
        {outsideFilter && (
          <p
            role="status"
            className="mx-5 me-14 mt-5 text-[13px] break-keep text-muted-foreground"
          >
            목록의 조건과 다른 작업이에요. 닫으면 전체 보드에서 보여 드려요.
          </p>
        )}
        {selected && (
          <TaskDetail key={selected.id} task={selected} studio={studio} />
        )}
      </SheetContent>
    </Sheet>
  )
}
