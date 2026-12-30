"use client"

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { Check, Files, Layers3, Trash2, UsersRound } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Workspace = {
  id: string
  name: string
  members: number
  documents: number
}
const sample: Workspace = {
  id: "demo",
  name: "Studio",
  members: 4,
  documents: 28,
}
type Props = {
  workspace?: Workspace
  onDelete?: (id: string) => Promise<void> | void
}

export default function Example({ workspace = sample, onDelete }: Props = {}) {
  return (
    <WorkspaceDeletion
      key={workspace.id}
      workspace={workspace}
      onDelete={onDelete}
    />
  )
}

function WorkspaceDeletion({
  workspace,
  onDelete,
}: Props & { workspace: Workspace }) {
  const id = useId()
  const title = useRef<HTMLHeadingElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [reviewed, setReviewed] = useState(false)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [status, setStatus] = useState<"idle" | "failed" | "deleted">("idle")
  const matched = Boolean(workspace.name.trim()) && text === workspace.name
  const { run, pending: busy } = useSingleRequest()
  const deleted = status === "deleted"
  useLayoutEffect(() => {
    if (deleted) title.current?.focus({ preventScroll: true })
  }, [deleted])
  async function remove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !matched) return
    setStatus("idle")
    const result = await run(() => onDelete?.(workspace.id))
    if (!result) return
    if (result.ok) {
      setOpen(false)
      setText("")
      setStatus("deleted")
    } else {
      setStatus("failed")
    }
  }
  return (
    <section
      data-block-preview="delete-workspace"
      aria-labelledby={id}
      className="mx-auto w-full max-w-[32rem] min-w-0 py-5 text-sm [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      {deleted ? (
        <div className="grid justify-items-start gap-3 py-3">
          <div className="grid size-10 place-items-center rounded-full bg-muted">
            <Check aria-hidden size={20} />
          </div>
          <h3
            id={id}
            tabIndex={-1}
            ref={title}
            className="text-xl/7 font-semibold tracking-tight outline-none"
          >
            {onDelete ? "작업실을 삭제했어요" : "삭제 과정을 마쳤어요"}
          </h3>
          {!onDelete && (
            <>
              <p className="text-sm text-muted-foreground">
                예시 데이터만 사용해 실제로 삭제된 정보는 없어요.
              </p>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setStatus("idle")
                  requestAnimationFrame(() =>
                    trigger.current?.focus({ preventScroll: true })
                  )
                }}
              >
                다시 체험하기
              </Button>
            </>
          )}
        </div>
      ) : (
        <>
          <h3 id={id} className="text-base/6 font-semibold tracking-tight">
            작업실 삭제
          </h3>
          <p className="mt-1 text-[13px]/5 break-keep text-muted-foreground">
            삭제하기 전에 영향을 받는 범위를 확인하세요.
          </p>
          <div className="mt-6 grid gap-5">
            <div className="border-y border-border py-3">
              <div className="flex items-center gap-2.5 border-b border-border/60 px-4 py-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-muted">
                  <Layers3 size={16} aria-hidden />
                </span>
                <p className="text-xl font-semibold wrap-anywhere">
                  {workspace.name}
                </p>
              </div>
              <dl className="grid grid-cols-2 divide-x divide-border/70 py-4">
                <div className="px-4">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <UsersRound aria-hidden size={14} />
                    멤버
                  </dt>
                  <dd className="mt-1.5 text-lg font-semibold tabular-nums">
                    {workspace.members}명
                  </dd>
                </div>
                <div className="px-4">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Files aria-hidden size={14} />
                    문서
                  </dt>
                  <dd className="mt-1.5 text-lg font-semibold tabular-nums">
                    {workspace.documents}개
                  </dd>
                </div>
              </dl>
            </div>
            <div>
              <details
                className="mb-5"
                onToggle={(e) => {
                  if (e.currentTarget.open) setReviewed(true)
                }}
              >
                <summary className="min-h-11 cursor-pointer font-medium text-primary">
                  삭제되는 범위 확인
                </summary>
                <p className="text-sm/6">
                  작업실 문서 {workspace.documents}개와 공유 링크가 사라져요.
                  멤버 {workspace.members}명의 작업실 접근 권한이 끝나요.
                </p>
              </details>
              <p className="mb-4 text-[15px]/6 break-keep">
                모든 멤버가 접근 권한을 잃어요. 삭제한 문서는{" "}
                <strong>복구할 수 없어요.</strong>
              </p>
              <AlertDialog
                open={open}
                onOpenChange={(next) => {
                  if (!busy) {
                    setOpen(next)
                    setText("")
                    setStatus("idle")
                  }
                }}
              >
                <AlertDialogTrigger asChild disabled={!reviewed}>
                  <Button
                    type="button"
                    ref={trigger}
                    variant="destructive-soft"
                    className="w-full"
                  >
                    <Trash2 aria-hidden />
                    작업실 삭제하기
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent
                  onOpenAutoFocus={(e) => {
                    e.preventDefault()
                    field.current?.focus()
                  }}
                  onEscapeKeyDown={(e) => {
                    if (busy) e.preventDefault()
                  }}
                >
                  <AlertDialogHeader>
                    <AlertDialogTitle className="wrap-anywhere">
                      {workspace.name} 작업실을 삭제할까요?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="break-keep">
                      멤버 {workspace.members}명이 접근 권한을 잃고 문서{" "}
                      {workspace.documents}개가 영구 삭제돼요.
                      {!onDelete && " 이 예시에서는 실제로 삭제하지 않아요."}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <form
                    onSubmit={remove}
                    className="grid gap-4"
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        (event.nativeEvent.isComposing || event.keyCode === 229)
                      )
                        event.preventDefault()
                    }}
                  >
                    <label className="grid gap-2 border-y border-border py-5 text-sm">
                      <span className="wrap-anywhere">
                        아래 이름을 띄어쓰기까지 똑같이 입력해 주세요.{" "}
                        <strong id={id + "-name"}>{workspace.name}</strong>
                      </span>
                      <Input
                        value={text}
                        ref={field}
                        readOnly={busy}
                        autoComplete="off"
                        spellCheck={false}
                        autoCapitalize="none"
                        aria-label="삭제할 작업실 이름"
                        aria-describedby={id + "-name"}
                        aria-invalid={
                          text.length > 0 && !workspace.name.startsWith(text)
                        }
                        onChange={(e) => {
                          setText(e.target.value)
                          setStatus("idle")
                        }}
                      />
                    </label>
                    {status === "failed" && (
                      <p role="alert" className="text-sm text-destructive">
                        작업실을 삭제하지 못했어요. 다시 시도해 주세요.
                      </p>
                    )}
                    <AlertDialogFooter>
                      <AlertDialogCancel type="button" disabled={busy}>
                        취소
                      </AlertDialogCancel>
                      <Button
                        type="submit"
                        disabled={!matched}
                        loading={busy}
                        variant="destructive"
                      >
                        영구 삭제
                      </Button>
                    </AlertDialogFooter>
                  </form>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
