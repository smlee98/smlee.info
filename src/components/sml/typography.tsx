"use client"

import { useState, useSyncExternalStore } from "react"
import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/sml/button"

const subscribe = () => () => {}
const applePlatform = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform)
const examples = ["구분선", "숫자 전환", "입력 라벨"]

export function TypeSample({
  title = "저장 버튼의 변화",
  width = "100",
  ellipsis = "…",
  initial = "text",
}: {
  width?: string
  ellipsis?: string
  title?: string
  initial?: "keys" | "text" | "filename"
} = {}) {
  const [expanded, setExpanded] = useState(false)
  const filename =
    "디자인 시스템_모바일 접근성 점검과 출시 전 수정 목록_2026년 12월.pdf"
  const apple = useSyncExternalStore(subscribe, applePlatform, () => false)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const matches = examples.filter((item) => item.includes(query.trim()))
  return (
    <article className="grid w-full max-w-80 min-w-0 gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <strong className="text-xl font-semibold">{title}</strong>
        <time className="shrink-0 text-sm text-muted-foreground tabular-nums">
          12월 23일
        </time>
      </div>
      <p className="text-base leading-7">
        새 문서 <strong className="tabular-nums">12건</strong>을 저장했어요.
      </p>
      <button
        type="button"
        className="grid min-h-11 min-w-0 gap-1 rounded-xl bg-muted/65 px-3 py-2 text-start text-sm focus-visible:outline-2 focus-visible:outline-ring"
        style={{ width: width + "%" }}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-[13px] text-muted-foreground">
          {expanded ? "파일명 줄이기" : "전체 파일명 보기"}
        </span>
        {expanded ? (
          <span className="break-all">{filename}</span>
        ) : (
          <span className="flex min-w-0" aria-label={filename}>
            <span className="overflow-hidden whitespace-nowrap">
              {filename.slice(0, -12)}
            </span>
            <span className="shrink-0">
              {ellipsis}
              {filename.slice(-6)}
            </span>
          </span>
        )}
      </button>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant={initial === "keys" ? "default" : "secondary"}
            className="gap-2 rounded-xl pe-2"
            aria-label="예제 검색"
            aria-keyshortcuts={apple ? "Meta+K" : "Control+K"}
            onKeyDown={(event) => {
              if (
                event.defaultPrevented ||
                event.nativeEvent.isComposing ||
                event.keyCode === 229 ||
                event.altKey ||
                event.shiftKey ||
                event.key.toLowerCase() !== "k" ||
                event.metaKey !== apple ||
                event.ctrlKey === apple
              )
                return
              event.preventDefault()
              event.stopPropagation()
              if (!event.repeat) setOpen(true)
            }}
          >
            <Search aria-hidden className="size-4 text-muted-foreground" />
            검색
            <KbdGroup aria-hidden className="ms-3">
              <Kbd>{apple ? "⌘" : "Ctrl"}</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-60 gap-3 p-3" aria-label="예제 검색">
          <Input
            type="search"
            aria-label="예제 이름"
            value={query}
            placeholder="예제 이름 검색"
            onChange={(event) => setQuery(event.target.value)}
          />
          <ul className="grid gap-2 px-1 text-sm" aria-label="검색 결과">
            {matches.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {!matches.length && (
            <p role="status" className="px-1 text-sm text-muted-foreground">
              일치하는 예제가 없어요.
            </p>
          )}
        </PopoverContent>
      </Popover>
    </article>
  )
}
