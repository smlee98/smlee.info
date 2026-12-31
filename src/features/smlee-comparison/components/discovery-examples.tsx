"use client"

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react"
import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  BookOpen,
  CalendarDays,
  Check,
  History,
  Pin,
  Search,
  Star,
} from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../controls/accordion"
import { Button } from "../controls/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandHints,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  matching,
} from "../controls/command"
import styles from "./discovery-examples.module.css"
import { Specimen } from "./specimen"

const path = "@/features/smlee-comparison"
const imports = `import { PreviewSurface } from "${path}/components/specimen"
import styles from "${path}/components/discovery-examples.module.css"`

export function AccordionPreview() {
  const root = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(2)

  useLayoutEffect(() => {
    const node = root.current
    if (!node) return
    const triggers = Array.from(
      node.querySelectorAll<HTMLButtonElement>(
        '[data-slot="accordion-trigger"]'
      )
    )
    function measure() {
      if (!node) return
      const edge = node.getBoundingClientRect().bottom
      const count = triggers.filter(
        (trigger) => trigger.getBoundingClientRect().bottom <= edge + 0.5
      ).length
      const focused = triggers.indexOf(
        document.activeElement as HTMLButtonElement
      )
      if (focused >= count) triggers[count - 1]?.focus({ preventScroll: true })
      setVisible(count)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    node
      .querySelectorAll('[data-slot="accordion-item"]')
      .forEach((item) => observer.observe(item))
    measure()
    return () => observer.disconnect()
  }, [])

  return (
    <Accordion ref={root} className={styles.compact} type="single" collapsible>
      {[
        ["배송 기간", "2~3일 걸려요."],
        ["배송비", "3만 원 이상 무료예요."],
      ].map(([title, body], index) => (
        <AccordionItem key={title} value={title}>
          <AccordionTrigger disabled={index >= visible}>
            {title}
          </AccordionTrigger>
          <AccordionContent>{body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

const sections = {
  single: [
    ["배송 기간", "결제 후 2~3일 안에 도착해요."],
    ["배송비", "3만 원 이상 주문하면 무료예요."],
    ["교환과 반품", "받은 날부터 7일 안에 신청할 수 있어요."],
  ],
  multiple: [
    ["모임 장소", "시립 도서관 2층 모임방에서 만나요."],
    ["준비물", "이번 달에 읽은 책 한 권을 가져오세요."],
    ["참가비", "참가비는 없어요."],
  ],
  disabled: [
    ["신청 내역", "토요일 오전 10시 독서 모임을 신청했어요."],
    ["참가자 명단", "명단은 신청이 끝나면 공개해요."],
    ["문의 방법", "신청 확인 메일에 답장으로 문의해요."],
  ],
} as const

function Disclosure({ kind }: { kind: keyof typeof sections }) {
  const entries = sections[kind]
  const multiple = kind === "multiple"
  const hasDisabled = kind === "disabled"
  const props = multiple
    ? { type: "multiple" as const, defaultValue: [entries[0][0]] }
    : {
        type: "single" as const,
        collapsible: true,
        defaultValue: entries[0][0],
      }
  const source = `"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "${path}/controls/accordion"
${imports}

export function Details() {
  const items = ${JSON.stringify(entries)}
  return (
    <PreviewSurface>
      <Accordion className={styles.disclosure} type="${props.type}" ${multiple ? "" : "collapsible "}defaultValue={${JSON.stringify(props.defaultValue)}}>
        {items.map(([title, content], index) => (
          <AccordionItem key={title} value={title}${hasDisabled ? " disabled={index === 1}" : ""}>
            <AccordionTrigger>{title}</AccordionTrigger>
            <AccordionContent>{content}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <Accordion className={styles.disclosure} {...props}>
        {entries.map(([title, content], index) => (
          <AccordionItem
            key={title}
            value={title}
            disabled={hasDisabled && index === 1}
          >
            <AccordionTrigger>{title}</AccordionTrigger>
            <AccordionContent>{content}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Specimen>
  )
}

export function AccordionExamples() {
  return (
    <>
      <section>
        <h2 id="example">한 항목씩 펼치기</h2>
        <p>
          다른 제목을 누르면 열려 있던 내용이 닫혀요. 같은 제목을 다시 누르면
          모두 접혀요.
        </p>
        <Disclosure kind="single" />
      </section>
      <section>
        <h2 id="usage">여러 항목 펼치기</h2>
        <p>
          모임 장소와 준비물을 함께 확인해 보세요. 한 항목을 접어도 다른 항목은
          그대로 열려 있어요.
        </p>
        <Disclosure kind="multiple" />
      </section>
      <section>
        <h2 id="disabled">비활성 항목</h2>
        <p>
          참가자 명단은 신청이 끝나면 공개해요. 그전에는 명단을 열 수 없어요.
        </p>
        <Disclosure kind="disabled" />
      </section>
    </>
  )
}

const views = ["전체 글", "저장한 글", "최근 읽은 글"] as const

function ReadingPalette() {
  const [view, setView] = useState<string>(views[0])
  const [open, setOpen] = useState(false)
  const [descending, setDescending] = useState(true)
  const posts = [
    { title: "여행의 이유", saved: true },
    { title: "어린 왕자", saved: false },
    { title: "작별하지 않는다", saved: true },
  ]
  const visible =
    view === views[1]
      ? posts.filter((p) => p.saved)
      : view === views[2]
        ? posts.slice(0, 2)
        : posts
  const ordered = descending ? visible : [...visible].reverse()
  const [query, setQuery] = useState("")
  function change(next: boolean) {
    setOpen(next)
    setQuery("")
  }
  function choose(name: string) {
    if (name === "최신순" || name === "오래된 순")
      setDescending(name === "최신순")
    else setView(name)
  }
  return (
    <div className={styles.palette}>
      <div className={styles.note} role="status">
        <strong>{view}</strong>
        <span>{descending ? "최신순" : "오래된 순"}</span>
        <ol className={styles.posts}>
          {ordered.map((post) => (
            <li key={post.title}>{post.title}</li>
          ))}
        </ol>
      </div>
      <CommandDialog
        open={open}
        onOpenChange={change}
        trigger={
          <Button
            type="button"
            size="md"
            variant="weak"
            className={styles.launcher}
          >
            <Search size={18} aria-hidden />글 보기 변경
          </Button>
        }
      >
        <Command
          label="글 보기"
          filter={matching}
          vimBindings={false}
          onKeyDownCapture={(event) => {
            if (
              event.ctrlKey &&
              event.key === "Enter" &&
              event.target instanceof HTMLInputElement
            ) {
              event.preventDefault()
              event.stopPropagation()
              if (!event.repeat) choose(views[1])
            }
          }}
        >
          <CommandInput
            autoFocus
            value={query}
            onValueChange={setQuery}
            placeholder="명령 검색"
            onClear={query ? () => setQuery("") : undefined}
          />
          <CommandList>
            <CommandEmpty>검색 결과가 없어요.</CommandEmpty>
            <CommandGroup heading="글 목록" data-action="view">
              {views.map((name, index) => (
                <CommandItem
                  value={name}
                  key={name}
                  onMouseDown={(event) => event.preventDefault()}
                  onSelect={() => choose(name)}
                  aria-keyshortcuts={index === 1 ? "Control+Enter" : undefined}
                >
                  {index === 0 ? (
                    <BookOpen size={16} aria-hidden />
                  ) : index === 1 ? (
                    <Bookmark size={16} aria-hidden />
                  ) : (
                    <History size={16} aria-hidden />
                  )}
                  {name}
                  {index === 1 && (
                    <CommandShortcut>Ctrl + Enter</CommandShortcut>
                  )}
                  {name === view && (
                    <Check
                      size={16}
                      role="img"
                      aria-label="적용됨"
                      style={{ marginInlineStart: index === 1 ? 0 : "auto" }}
                    />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="정렬" data-action="sort">
              {["최신순", "오래된 순"].map((name) => (
                <CommandItem
                  key={name}
                  value={name}
                  onMouseDown={(event) => event.preventDefault()}
                  onSelect={() => choose(name)}
                >
                  {name === "최신순" ? (
                    <ArrowDown size={16} aria-hidden />
                  ) : (
                    <ArrowUp size={16} aria-hidden />
                  )}
                  {name}
                  {name === (descending ? "최신순" : "오래된 순") && (
                    <Check
                      size={16}
                      role="img"
                      aria-label="적용됨"
                      style={{ marginInlineStart: "auto" }}
                    />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
          <CommandHints />
        </Command>
      </CommandDialog>
    </div>
  )
}

export function CommandPreview() {
  const [query, setQuery] = useState("")
  const [starred, setStarred] = useState(false)
  const [pinned, setPinned] = useState(false)
  return (
    <Command
      label="글 명령"
      className={styles.inlineCommand}
      filter={matching}
      vimBindings={false}
    >
      <CommandInput
        placeholder="명령 검색"
        value={query}
        onValueChange={setQuery}
        onClear={query ? () => setQuery("") : undefined}
      />
      <CommandList>
        <CommandEmpty>결과가 없어요.</CommandEmpty>
        <CommandItem
          value="별표"
          keywords={["즐겨찾기"]}
          onSelect={() => setStarred(!starred)}
        >
          <Star
            size={16}
            aria-hidden
            fill={starred ? "currentColor" : "none"}
          />
          {starred ? "별표 해제" : "별표 추가"}
        </CommandItem>
        <CommandItem
          value="고정"
          keywords={["핀"]}
          onSelect={() => setPinned(!pinned)}
        >
          <Pin size={16} aria-hidden fill={pinned ? "currentColor" : "none"} />
          {pinned ? "고정 해제" : "상단 고정"}
        </CommandItem>
      </CommandList>
    </Command>
  )
}

type CommandMode = "search" | "empty"

export function NoteCommands({ mode }: { mode: CommandMode }) {
  const [query, setQuery] = useState(mode === "empty" ? "인쇄" : "")
  const [pinned, setPinned] = useState(false)
  const [starred, setStarred] = useState(false)
  const [showDate, setShowDate] = useState(false)
  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)
      return
    if (event.key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      setQuery("")
    }
  }

  const actions = [
    {
      key: "고정",
      Icon: Pin,
      enabled: pinned,
      update: setPinned,
      keywords: ["핀", "상단"],
    },
    {
      key: "별표",
      Icon: Star,
      enabled: starred,
      update: setStarred,
      keywords: ["즐겨찾기"],
    },
    {
      key: "날짜",
      Icon: CalendarDays,
      enabled: showDate,
      update: setShowDate,
      keywords: ["작성일"],
    },
  ]

  return (
    <div className={styles.actions} onKeyDownCapture={keyDown}>
      <div className={styles.note} role="status">
        <strong>
          {pinned && <Pin size={16} aria-label="고정됨" />}
          {starred && (
            <Star size={16} fill="currentColor" aria-label="별표 표시됨" />
          )}
          독서 노트
        </strong>
        {showDate && <span>12월 31일</span>}
      </div>
      <Command label="독서 노트 명령" filter={matching} vimBindings={false}>
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder="명령 검색"
          onClear={query ? () => setQuery("") : undefined}
        />
        <CommandList>
          <CommandEmpty>검색 결과가 없어요.</CommandEmpty>
          <CommandGroup heading="노트 편집">
            {actions.map(({ key, Icon, enabled, update, keywords }) => (
              <CommandItem
                key={key}
                value={key}
                keywords={keywords}
                onSelect={() => {
                  update(!enabled)
                }}
              >
                <Icon size={18} aria-hidden />
                {key} {enabled ? "해제" : "표시"}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  )
}

function CommandExample({ mode }: { mode: CommandMode }) {
  const source = `"use client"

import { useState } from "react"
import { Pin, Star, CalendarDays } from "lucide-react"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, matching } from "${path}/controls/command"
${imports}

export function NoteCommands() {
  const [query, setQuery] = useState("${mode === "empty" ? "인쇄" : ""}")
  const [pinned, setPinned] = useState(false)
  const [starred, setStarred] = useState(false)
  const [showDate, setShowDate] = useState(false)
  const actions = [
    { key: "고정", Icon: Pin, enabled: pinned, update: setPinned, keywords: ["핀", "상단"] },
    { key: "별표", Icon: Star, enabled: starred, update: setStarred, keywords: ["즐겨찾기"] },
    { key: "날짜", Icon: CalendarDays, enabled: showDate, update: setShowDate, keywords: ["작성일"] },
  ]
  return (
    <PreviewSurface>
      <div className={styles.actions} onKeyDownCapture={(event) => {
        if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
        if (event.key === "Escape") {
          event.preventDefault()
          event.stopPropagation()
          setQuery("")
        }
      }}>
        <div className={styles.note} role="status">
          <strong>
            {pinned && <Pin size={16} aria-label="고정됨" />}
            {starred && <Star size={16} fill="currentColor" aria-label="별표 표시됨" />}
            독서 노트
          </strong>
          {showDate && <span>12월 31일</span>}
        </div>
          <Command label="독서 노트 명령" vimBindings={false} filter={matching}>
            <CommandInput value={query} onValueChange={setQuery}
              placeholder="명령 검색" onClear={query ? () => setQuery("") : undefined} />
            <CommandList>
              <CommandEmpty>검색 결과가 없어요.</CommandEmpty>
              <CommandGroup heading="노트 편집">
                {actions.map(({ key, Icon, enabled, update, keywords }) => (
                  <CommandItem key={key} value={key} keywords={keywords}
                    onSelect={() => { update(!enabled) }}>
                    <Icon size={18} aria-hidden />
                    {key} {enabled ? "해제" : "표시"}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
      </div>
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <NoteCommands mode={mode} />
    </Specimen>
  )
}

export function CommandExamples() {
  return (
    <>
      <section>
        <h2 id="example">명령 찾기</h2>
        <p>
          ‘별표’나 ‘작성일’을 검색해 보세요. 명령을 실행하면 독서 노트의 표시가
          바뀌어요.
        </p>
        <CommandExample mode="search" />
      </section>
      <section>
        <h2 id="usage">검색 결과가 없을 때</h2>
        <p>
          검색어를 지우면 모든 명령이 다시 보여요. 지우기 버튼을 누른 뒤 바로 새
          검색어를 입력할 수 있어요.
        </p>
        <CommandExample mode="empty" />
      </section>
      <section>
        <h2 id="navigation">명령 팔레트</h2>
        <p>
          ‘글 보기 변경’을 눌러 목록이나 정렬을 선택해요. 검색창에서 Ctrl +
          Enter를 누르면 저장한 글이 보여요. 체크 표시로 적용된 항목을 확인하고
          Esc를 누르거나 바깥을 눌러 닫아요.
        </p>
        <Specimen
          source={`"use client"

import { useState } from "react"
import { Search, ArrowDown, ArrowUp, BookOpen, Bookmark, History, Check } from "lucide-react"
import { Button } from "${path}/controls/button"
import {
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandHints,
  CommandItem, CommandList, CommandShortcut, matching,
} from "${path}/controls/command"
${imports}

const views = ["전체 글", "저장한 글", "최근 읽은 글"] as const

function ReadingPalette() {
  const [view, setView] = useState<string>(views[0])
  const [open, setOpen] = useState(false)
  const [descending, setDescending] = useState(true)
  const posts = [
    { title: "여행의 이유", saved: true },
    { title: "어린 왕자", saved: false },
    { title: "작별하지 않는다", saved: true },
  ]
  const visible =
    view === views[1]
      ? posts.filter((p) => p.saved)
      : view === views[2]
        ? posts.slice(0, 2)
        : posts
  const ordered = descending ? visible : [...visible].reverse()
  const [query, setQuery] = useState("")
  function change(next: boolean) {
    setOpen(next)
    setQuery("")
  }
  function choose(name: string) {
    if (name === "최신순" || name === "오래된 순")
      setDescending(name === "최신순")
    else setView(name)

  }
  return (
    <div className={styles.palette}>
      <div className={styles.note} role="status">
        <strong>{view}</strong>
        <span>{descending ? "최신순" : "오래된 순"}</span>
        <ol className={styles.posts}>
          {ordered.map((post) => (
            <li key={post.title}>{post.title}</li>
          ))}
        </ol>
      </div>
      <CommandDialog
        open={open}
        onOpenChange={change}
        trigger={
          <Button type="button" size="md" variant="weak" className={styles.launcher}>
            <Search size={18} aria-hidden />
            글 보기 변경
          </Button>
        }
      >
        <Command
          label="글 보기"
          filter={matching}
          vimBindings={false}
          onKeyDownCapture={(event) => {
            if (
              event.ctrlKey &&
              event.key === "Enter" &&
              event.target instanceof HTMLInputElement
            ) {
              event.preventDefault()
              event.stopPropagation()
              if (!event.repeat) choose(views[1])
            }
          }}
        >
          <CommandInput
            autoFocus
            value={query}
            onValueChange={setQuery}
            placeholder="명령 검색"
            onClear={query ? () => setQuery("") : undefined}
          />
          <CommandList>
            <CommandEmpty>검색 결과가 없어요.</CommandEmpty>
            <CommandGroup heading="글 목록" data-action="view">
              {views.map((name, index) => (
                <CommandItem
                  value={name}
                  key={name}
                  onMouseDown={(event) => event.preventDefault()}
                  onSelect={() => choose(name)}
                  aria-keyshortcuts={index === 1 ? "Control+Enter" : undefined}
                >
                  {index === 0 ? <BookOpen size={16} aria-hidden /> : index === 1 ? <Bookmark size={16} aria-hidden /> : <History size={16} aria-hidden />}
                  {name}
                  {index === 1 && (
                    <CommandShortcut>Ctrl + Enter</CommandShortcut>
                  )}
                  {name === view && (
                    <Check size={16} role="img" aria-label="적용됨" style={{ marginInlineStart: index === 1 ? 0 : "auto" }} />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="정렬" data-action="sort">
              {["최신순", "오래된 순"].map((name) => (
                <CommandItem
                  key={name}
                  value={name}
                  onMouseDown={(event) => event.preventDefault()}
                  onSelect={() => choose(name)}
                >
                  {name === "최신순" ? <ArrowDown size={16} aria-hidden /> : <ArrowUp size={16} aria-hidden />}
                  {name}
                  {name === (descending ? "최신순" : "오래된 순") && (
                    <Check size={16} role="img" aria-label="적용됨" style={{ marginInlineStart: "auto" }} />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
          <CommandHints />
        </Command>
      </CommandDialog>
    </div>
  )
}

export function PaletteExample() {
  return (
    <PreviewSurface>
      <ReadingPalette />
    </PreviewSurface>
  )
}`}
        >
          <ReadingPalette />
        </Specimen>
      </section>
    </>
  )
}
