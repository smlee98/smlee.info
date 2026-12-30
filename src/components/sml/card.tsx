"use client"

import { useState } from "react"
import { Bookmark, Ellipsis, FileText } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/sml/button"

export function Library({
  title = "제주 여행 계획 및 일정표.pdf",
  initial = "guide",
  size = "sm",
}: {
  initial?: "guide" | "file" | "group"
  title?: string
  size?: "sm" | "default"
} = {}) {
  const [expanded, setExpanded] = useState(initial === "group")
  const [active, setActive] = useState(initial === "file" ? 1 : 0)
  const docs = [
    {
      title: "컴포넌트 가이드",
      format: "문서",
      body: "자주 쓰는 버튼과 입력 예제를 한곳에서 확인해요.",
    },
    {
      title,
      format: "PDF · 2.4MB",
      body: "첫째 날은 제주 시내를 산책하고 둘째 날은 동쪽 해안길을 걸어요.",
    },
    {
      title: "발표 자료",
      format: "슬라이드",
      body: "발표 일정과 순서를 확인해요.",
    },
    {
      title: "키 비주얼",
      format: "이미지",
      body: "표지에 사용할 이미지를 모았어요.",
    },
  ]
  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-lg">팀 자료실</strong>
        <Button
          variant="ghost"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "한 개만 보기" : "전체 보기"}
        </Button>
      </div>
      <ul className="grid gap-1">
        {docs.map((doc, i) => (
          <li key={i} hidden={!expanded && i !== active}>
            <Entry
              doc={doc}
              active={i === active}
              onSelect={() => setActive(i)}
              size={size}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
function Entry({
  doc,
  active,
  onSelect,
  size,
}: {
  doc: { title: string; format: string; body: string }
  active: boolean
  onSelect: () => void
  size: "sm" | "default"
}) {
  const { title, format, body } = doc
  const [preview, setPreview] = useState(false)
  const [large, setLarge] = useState(false)
  const [saved, setSaved] = useState(false)
  const [offline, setOffline] = useState(false)
  return (
    <div
      className={
        active ? "grid gap-1 rounded-2xl bg-muted/60 p-2" : "grid gap-1 p-2"
      }
    >
      <div className="flex items-center gap-1">
        <Dialog>
          <DialogTrigger
            className={
              "flex min-h-14 min-w-0 flex-1 items-center gap-2 rounded-xl px-1 text-start outline-ring focus-visible:outline-2 " +
              (size === "sm" ? "text-sm" : "text-base")
            }
            onClick={onSelect}
          >
            <FileText
              aria-hidden
              className="size-5 shrink-0 text-muted-foreground"
            />
            <span className="grid min-w-0 gap-1">
              <strong className="line-clamp-2 break-all">{title}</strong>
              <span className="text-[13px] text-muted-foreground">
                {format}
                {offline ? " · 오프라인" : ""}
              </span>
            </span>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="break-all">{title}</DialogTitle>
              <DialogDescription>{format} · 12월 23일 수정</DialogDescription>
            </DialogHeader>
            <p className={large ? "text-lg" : "text-sm"}>{body}</p>
          </DialogContent>
        </Dialog>
        <Button
          size="icon-lg"
          variant={saved ? "secondary" : "ghost"}
          aria-label={saved ? "저장됨" : "저장"}
          aria-pressed={saved}
          onClick={() => setSaved(!saved)}
        >
          <Bookmark className={saved ? "fill-current" : undefined} />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon-lg" variant="ghost" aria-label="파일 더보기">
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuCheckboxItem
              checked={offline}
              onCheckedChange={(next) => setOffline(next === true)}
            >
              오프라인에서 보기
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={large}
              onCheckedChange={setLarge}
            >
              큰 글자로 보기
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {active && (
        <>
          <Button
            variant="ghost"
            className="justify-self-start"
            aria-expanded={preview}
            onClick={() => setPreview(!preview)}
          >
            {preview ? "미리보기 닫기" : "문서 미리보기"}
          </Button>
          {preview && (
            <p className={large ? "px-2 text-base" : "px-2 text-sm"}>{body}</p>
          )}
        </>
      )}
    </div>
  )
}
