"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import {
  ChevronDown,
  FileText,
  FolderOpen,
  FolderPlus,
  Plus,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { EmptyState } from "@/components/ui/display"
import { DropZone } from "@/components/ui/drop-zone"
import { Input } from "@/components/ui/input"

const examples = ["배포 전 체크리스트", "12월 회의 메모"]
const titleLimit = 80

export default function Example() {
  const id = useId()
  const [records, setRecords] = useState<
    { key: number; title: string; source: string }[]
  >([])
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [invalid, setInvalid] = useState(false)
  const serial = useRef(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const added = useRef(false)

  function add(titles: string[], source: string) {
    const entries = titles.map((title) => ({
      key: ++serial.current,
      title,
      source,
    }))
    setRecords((previous) => [...previous, ...entries])
    toast.success(
      titles.length === 1
        ? "자료를 추가했어요."
        : "예제 자료 " + titles.length + "개를 추가했어요."
    )
  }
  function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const title = name.trim()
    if (!title) {
      setInvalid(true)
      input.current?.focus()
      return
    }
    add([title], "직접 추가")
    added.current = true
    setOpen(false)
  }
  function remove(key: number) {
    heading.current?.focus({ preventScroll: true })
    setRecords((previous) => previous.filter((record) => record.key !== key))
    toast.success("자료를 삭제했어요.")
  }
  return (
    <section
      data-block-preview="first-record"
      aria-labelledby={id}
      className="studio-block studio-block-padded grid max-w-[42rem] gap-4 text-sm"
    >
      <header className="flex min-w-0 flex-wrap items-center gap-3">
        <span className="studio-block-icon grid">
          <FolderOpen className="size-[19px]" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">Studio · 작업실 자료</p>
          <h3
            id={id}
            ref={heading}
            tabIndex={-1}
            className="text-base/5 font-semibold tracking-tight outline-none"
          >
            내 자료
          </h3>
        </div>
        <Badge variant="secondary">{records.length}개</Badge>
      </header>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (next) {
            setName("")
            setInvalid(false)
            added.current = false
          }
          setOpen(next)
        }}
      >
        {records.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 py-3 [&_h3]:text-base">
            <EmptyState
              title="아직 자료가 없어요"
              description="이름을 직접 입력하거나 파일에서 가져오세요. 첫 자료가 여기에 표시돼요."
              icon={<FolderPlus />}
              action={
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  <DialogTrigger asChild>
                    <Button type="button" size="sm">
                      <Plus aria-hidden />새 자료 만들기
                    </Button>
                  </DialogTrigger>
                  <Button
                    type="button"
                    size="sm"
                    variant="tertiary"
                    onClick={() => {
                      heading.current?.focus({ preventScroll: true })
                      add(examples, "예제")
                    }}
                  >
                    예제 불러오기
                  </Button>
                </div>
              }
            />
          </div>
        ) : (
          <>
            <ul
              aria-label="작업실 자료"
              className="divide-y divide-border/60 rounded-2xl border border-border/70"
            >
              {records.map((record) => (
                <li
                  key={record.key}
                  className="flex min-w-0 items-center gap-2 px-3 py-2.5"
                >
                  <FileText
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium wrap-anywhere">{record.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {record.source}
                    </p>
                  </div>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    type="button"
                    aria-label={record.title + " 삭제"}
                    onClick={() => remove(record.key)}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
            <div className="flex justify-end">
              <DialogTrigger asChild>
                <Button type="button" size="sm" variant="tertiary">
                  <Plus aria-hidden />새 자료 만들기
                </Button>
              </DialogTrigger>
            </div>
          </>
        )}
        <DialogContent
          className="sm:max-w-sm"
          onCloseAutoFocus={(event) => {
            if (added.current) {
              event.preventDefault()
              heading.current?.focus({ preventScroll: true })
            }
          }}
        >
          <div className="space-y-1.5 pe-6">
            <DialogTitle>새 자료 만들기</DialogTitle>
            <DialogDescription>
              목록에 표시할 이름을 정해 주세요.
            </DialogDescription>
          </div>
          <form noValidate onSubmit={create} className="grid gap-3">
            <label htmlFor={id + "-name"} className="text-[13px] font-medium">
              자료 이름
            </label>
            <Input
              ref={input}
              id={id + "-name"}
              value={name}
              maxLength={titleLimit}
              aria-invalid={invalid || undefined}
              aria-describedby={invalid ? id + "-error" : undefined}
              onChange={(e) => {
                setName(e.target.value)
                setInvalid(false)
              }}
              placeholder="예: 이번 주 회의 메모"
            />
            {invalid && (
              <p
                role="alert"
                id={id + "-error"}
                className="text-xs text-red-700 dark:text-red-300"
              >
                자료 이름을 입력해 주세요.
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <DialogClose asChild>
                <Button variant="tertiary" size="sm" type="button">
                  취소
                </Button>
              </DialogClose>
              <Button size="sm" type="submit">
                만들기
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <details className="group rounded-2xl bg-muted/45">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-2xl px-3 py-3 text-[13px] font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
          파일에서 가져오기{" "}
          <ChevronDown
            className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
            aria-hidden
          />
        </summary>
        <div className="px-3 pb-3 [&_label]:text-center [&_label]:break-keep">
          <DropZone
            accept={[".txt", ".md"]}
            maxSize={1_000_000}
            description="TXT·MD 1MB 이하 · 파일 이름만 추가해요."
            onFiles={([file]) => {
              if (!file) return
              heading.current?.focus({ preventScroll: true })
              add([file.name.slice(0, titleLimit)], "파일에서 추가")
            }}
          />
        </div>
      </details>
    </section>
  )
}
