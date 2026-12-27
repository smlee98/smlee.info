"use client"

import { useRef, useState } from "react"
import { BookOpen, PenLine } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"

import { SourcePassage } from "../blocks/cited-answer"
import { SentenceDiff } from "../blocks/draft-review"
import { original, reference } from "./data"
import {
  currentDraft,
  dirty,
  hasRevision,
  versionOf,
  type Draft,
} from "./model"
import type { Studio } from "./use-studio"

export const status: Record<Draft["phase"], string> = {
  editing: "초안",
  requested: "승인 대기",
  running: "반영 중",
  failed: "반영 실패",
  returned: "수정 요청",
  complete: "반영 완료",
}
function Citation({ index }: { index: number }) {
  const [open, setOpen] = useState(false)
  const note = reference[index]
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={index + 1 + "번 문장 출처 · " + note.title}
          className="-ms-2 h-auto min-h-8 gap-1.5 px-2 text-xs text-(--ui-secondary-fg,var(--foreground))"
        >
          <BookOpen aria-hidden className="size-3.5!" />
          {note.title}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label={note.title + " 원문"}
        align="start"
        className="w-84 gap-1"
      >
        <h4 className="font-semibold">{note.title}</h4>
        <p className="text-xs text-muted-foreground">{note.location}</p>
        <SourcePassage note={note} />
        <Button
          variant="secondary"
          className="mt-2"
          type="button"
          onClick={() => setOpen(false)}
        >
          문장으로 돌아가기
        </Button>
      </PopoverContent>
    </Popover>
  )
}

export function DraftEditor({
  studio,
  compare = false,
  locked = false,
}: {
  studio: Studio
  compare?: boolean
  locked?: boolean
}) {
  const { state, dispatch } = studio
  const doc = state.document
  const edited = dirty(doc)
  const version = versionOf(doc)
  const key = { taskId: doc.taskId, version }
  const [active, edit] = useState<number>()
  const heading = useRef<HTMLHeadingElement>(null)
  const fields = useRef<(HTMLTextAreaElement | null)[]>([])
  const mutable = doc.phase !== "complete" && doc.phase !== "running" && !locked
  const revised = hasRevision(doc)
  const blank = doc.edits.some((line) => !line.trim())
  function finish(save: boolean) {
    dispatch({ ...key, type: save ? "save" : "discard" })
    edit(undefined)
    requestAnimationFrame(() => heading.current?.focus())
  }
  return (
    <section aria-label="문장 검토" className="grid min-w-0 gap-3">
      <h3
        ref={heading}
        tabIndex={-1}
        className="scroll-mt-36 text-sm font-semibold tracking-tight outline-none"
      >
        {compare ? "문장 비교" : "안내 문구"}{" "}
        <span className="ms-1 font-medium text-muted-foreground tabular-nums">
          v{version}
        </span>
        {edited && (
          <span className="ms-2 text-xs font-normal text-muted-foreground">
            저장 전
          </span>
        )}
      </h3>
      {currentDraft(doc).lines.map((line, i) => {
        const editing = mutable && (active === i || doc.edits[i] !== line)
        return (
          <div key={i} className="min-w-0">
            {editing ? (
              <Textarea
                ref={(node) => {
                  fields.current[i] = node
                }}
                aria-label={i + 1 + "번 문장 수정"}
                aria-invalid={!doc.edits[i].trim()}
                className="mt-2 min-h-20"
                maxLength={600}
                value={doc.edits[i]}
                onChange={(e) =>
                  dispatch({
                    ...key,
                    type: "edit",
                    index: i,
                    text: e.target.value,
                  })
                }
              />
            ) : compare ? (
              <SentenceDiff change={{ before: original[i], after: line }} />
            ) : (
              <p className="text-sm/6 wrap-anywhere break-keep">{line}</p>
            )}
            <div className="mt-1 flex flex-wrap items-center justify-between gap-1">
              <Citation index={i} />
              {mutable && !editing && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={i + 1 + "번 문장 편집"}
                  className="gap-1 px-2 text-xs text-muted-foreground"
                  onClick={() => {
                    edit(i)
                    requestAnimationFrame(() => fields.current[i]?.focus())
                  }}
                >
                  <PenLine aria-hidden className="size-3!" />
                  수정
                </Button>
              )}
            </div>
          </div>
        )
      })}
      {mutable && (active !== undefined || edited) && (
        <div className="grid gap-2">
          {blank && (
            <p role="alert" className="text-[13px] text-destructive">
              빈 문장을 채워 주세요.
            </p>
          )}
          {!blank && edited && !revised && (
            <p className="text-[13px] text-muted-foreground">
              앞뒤 공백을 제외하면 이전 문장과 같아요. 내용을 바꾸거나 수정을
              취소해 주세요.
            </p>
          )}
          {!compare && doc.requested === version && revised && (
            <p className="text-[13px] text-muted-foreground">
              저장하면 v{version} 승인 요청이 만료돼요.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => finish(false)}
            >
              수정 취소
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!revised}
              onClick={() => finish(true)}
            >
              새 버전 저장
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
