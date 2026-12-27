"use client"

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { Ellipsis, NotebookPen, Save } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Button } from "@/components/ui/button"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const initial =
  "**다음 배포에서 확인할 것**\n\n- 모바일 미리보기 다시 보기\n- 변경된 안내 문구 정리"
export default function Example({
  initialNote = initial,
  onSave,
}: {
  initialNote?: string
  onSave?: (value: string) => void | Promise<void>
} = {}) {
  const id = useId()
  const [saved, setSaved] = useState(initialNote)
  const [draft, edit] = useState(initialNote)
  const [mode, setMode] = useState("rich")
  const [allTools, setAllTools] = useState(false)
  const { run, pending } = useSingleRequest()
  const [failed, setFailed] = useState(false)
  const attempt = useRef(0)
  const changed = draft !== saved
  const form = useRef<HTMLFormElement>(null)
  const returnToEditor = useRef(false)
  useLayoutEffect(() => {
    if (changed || !returnToEditor.current) return
    returnToEditor.current = false
    const active = document.activeElement
    if (
      active !== document.body &&
      !(active?.matches("button:disabled") && form.current?.contains(active))
    )
      return
    form.current
      ?.querySelector<HTMLElement>(
        'textarea,pre[tabindex],[role="textbox"]:not([hidden] *)'
      )
      ?.focus()
  }, [changed])
  function update(text: string) {
    edit(text)
    setFailed(false)
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || !changed || !draft.trim()) return
    setFailed(false)
    const result = await run(() => {
      if (onSave) return onSave(draft)
      if (attempt.current++ === 0) throw new Error("Demo save")
    })
    if (!result) return
    if (!result.ok) {
      setFailed(true)
      return
    }
    returnToEditor.current = true
    setSaved(draft)
    toast.success("메모를 저장했어요.")
  }
  return (
    <form
      className="studio-block studio-block-padded grid max-w-[42rem] gap-5 text-sm"
      ref={form}
      data-block-preview="notes"
      aria-labelledby={id}
      onSubmit={save}
    >
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-500/12 text-amber-800 dark:text-amber-300">
            <NotebookPen aria-hidden size={17} />
          </span>
          <div>
            <p className="text-xs/4 text-muted-foreground">Studio · 노트</p>
            <h3 id={id} className="text-base/5 font-semibold tracking-tight">
              배포 준비 메모
            </h3>
          </div>
        </div>
        <span
          role="status"
          className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs/4 text-muted-foreground"
        >
          {pending
            ? "저장 중"
            : failed
              ? "저장 실패"
              : changed
                ? "저장 전"
                : "최신본"}
        </span>
      </header>
      <div className="grid min-w-0 gap-2">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <ToggleGroup
            type="single"
            value={mode}
            onValueChange={(v) => v && setMode(v)}
            aria-label="편집 방식"
            className="w-fit rounded-xl bg-muted p-0.5"
          >
            <ToggleGroupItem
              value="rich"
              size="sm"
              className="min-w-0 rounded-lg px-3 text-xs"
            >
              서식 편집
            </ToggleGroupItem>
            <ToggleGroupItem
              value="text"
              size="sm"
              className="min-w-0 rounded-lg px-3 text-xs"
            >
              텍스트
            </ToggleGroupItem>
          </ToggleGroup>
          {mode === "rich" && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              aria-expanded={allTools}
              aria-controls={id + "-editor"}
              onClick={() => setAllTools(!allTools)}
              className="px-2 @min-[22rem]:hidden"
            >
              <Ellipsis aria-hidden />
              {allTools ? "서식 접기" : "서식 더보기"}
            </Button>
          )}
        </div>
        {mode === "rich" ? (
          <div
            id={id + "-editor"}
            className={
              "min-w-0 [&>div]:max-w-none " +
              (allTools
                ? ""
                : "@max-[22rem]:[&_[role=group]>button:nth-child(n+5)]:hidden")
            }
          >
            <RichTextEditor
              value={draft}
              onValueChange={update}
              label="메모 본문"
              readOnly={pending}
            />
          </div>
        ) : (
          <Textarea
            value={draft}
            onChange={(e) => update(e.target.value)}
            aria-label="메모 본문"
            aria-describedby={id + "-help"}
            readOnly={pending}
            className="min-h-40"
          />
        )}
        <p id={id + "-help"} className="text-xs text-muted-foreground">
          {mode === "text"
            ? "줄바꿈과 목록 기호를 그대로 저장해요."
            : "텍스트로 바꿔도 줄바꿈과 목록이 남아요."}
        </p>
      </div>
      {!onSave && (
        <p className="-mt-2 rounded-xl bg-muted/60 px-3 py-2 text-xs/5 break-keep text-muted-foreground">
          시연에서는 첫 저장이 실패해요. 다시 저장해 보세요.
        </p>
      )}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border/65 pt-3">
        {failed && (
          <p role="alert" className="w-full text-xs/5 text-destructive">
            저장하지 못했어요. 작성한 메모는 그대로예요.
          </p>
        )}
        {!draft.trim() && (
          <p className="text-xs/5 text-muted-foreground">
            저장하려면 메모를 입력해 주세요.
          </p>
        )}
        {changed && (
          <details className="min-w-0 grow text-xs/5 text-muted-foreground open:basis-full">
            <summary className="w-fit cursor-pointer py-1">
              마지막 저장본 보기
            </summary>
            <p className="mt-1.5 rounded-xl bg-muted/50 p-3 wrap-anywhere whitespace-pre-wrap">
              {saved}
            </p>
          </details>
        )}
        <div className="ms-auto flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!changed || pending}
            onClick={() => {
              returnToEditor.current = true
              edit(saved)
              setFailed(false)
              toast.success("저장된 메모로 되돌렸어요.")
            }}
          >
            되돌리기
          </Button>
          <Button
            size="sm"
            type="submit"
            loading={pending}
            disabled={!changed || !draft.trim()}
          >
            <Save aria-hidden />
            {failed ? "다시 저장" : "저장하기"}
          </Button>
        </div>
      </footer>
    </form>
  )
}
