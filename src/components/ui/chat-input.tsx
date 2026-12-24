"use client"

import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"
import {
  ArrowUp,
  Check,
  ChevronDown,
  MessageCircle,
  Paperclip,
  Search,
  Square,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

function PromptInput({
  value,
  onValueChange,
  onSend,
  onStop,
  onAttach,
  streaming,
  disabled,
  leadingTools,
  tools,
  children,
  label = "무엇이든 물어보세요",
  className,
}: {
  value: string
  onValueChange: (value: string) => void
  onSend: (value: string) => void | Promise<void>
  onStop?: () => void
  onAttach?: () => void
  streaming?: boolean
  disabled?: boolean
  leadingTools?: ReactNode
  tools?: ReactNode
  children?: ReactNode
  label?: string
  className?: string
}) {
  const ref = useRef<HTMLFormElement>(null)
  const compose = useRef(false)
  const busy = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  const blocked = disabled || streaming || pending || !value.trim()
  return (
    <form
      ref={ref}
      data-slot="prompt-input"
      aria-label="메시지 작성"
      className={cn(
        "grid w-full min-w-0 gap-1 rounded-[var(--ui-radius-surface,18px)] border border-input/70 bg-[var(--ui-field,var(--card))] p-2 transition-[border-color,box-shadow] duration-(--ui-enter) ease-(--ui-ease) focus-within:border-[var(--ui-focus,var(--ring))] has-[textarea:focus-visible]:ring-2 has-[textarea:focus-visible]:ring-[var(--ui-focus,var(--ring))]/20 motion-reduce:transition-none",
        className
      )}
      onSubmit={async (e) => {
        e.preventDefault()
        if (blocked || compose.current || busy.current) return
        busy.current = true
        setError(false)
        setPending(true)
        try {
          await onSend(value.trim())
        } catch {
          setError(true)
        } finally {
          busy.current = false
          setPending(false)
        }
      }}
    >
      {children && (
        <div className="flex min-w-0 flex-wrap gap-1.5 px-1 pt-1">
          {children}
        </div>
      )}
      <textarea
        className="block field-sizing-content max-h-40 min-h-11 w-full min-w-0 resize-none overflow-y-auto overscroll-contain rounded-[var(--ui-radius-control,12px)] bg-transparent px-2.5 py-2 text-base/6 wrap-anywhere outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60 md:text-sm/6"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        aria-label={label}
        placeholder={label}
        disabled={disabled}
        rows={1}
        onCompositionStart={() => {
          compose.current = true
        }}
        onCompositionEnd={() => {
          compose.current = false
        }}
        onKeyDown={(e) => {
          if (
            e.key !== "Enter" ||
            e.shiftKey ||
            e.altKey ||
            e.ctrlKey ||
            e.metaKey ||
            e.nativeEvent.isComposing ||
            e.keyCode === 229 ||
            compose.current
          )
            return
          e.preventDefault()
          if (!e.repeat && !blocked) ref.current?.requestSubmit()
        }}
      />
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <div className="flex min-w-0 flex-wrap items-center gap-0.5">
          {onAttach && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="파일 첨부"
              disabled={disabled}
              className="text-muted-foreground hover:text-foreground"
              onClick={onAttach}
            >
              <Paperclip />
            </Button>
          )}
          {leadingTools}
        </div>
        <div className="ms-auto flex max-w-full flex-wrap items-center justify-end gap-1">
          {tools}
          {streaming && onStop ? (
            <Button
              key="stop"
              type="button"
              variant="tertiary"
              size="icon-sm"
              aria-label="응답 중지"
              onClick={onStop}
            >
              <Square className="size-3 fill-current" />
            </Button>
          ) : (
            <Button
              key="send"
              type="submit"
              variant={blocked && !pending ? "tertiary" : "default"}
              size="icon-sm"
              aria-label="메시지 보내기"
              loading={pending}
              disabled={blocked}
            >
              <ArrowUp />
            </Button>
          )}
        </div>
      </div>
      {error && (
        <p className="px-2 pt-1 text-xs text-destructive" role="status">
          보내지 못했어요. 다시 시도해 주세요.
        </p>
      )}
    </form>
  )
}

function PromptSuggestion({
  className,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      variant="outline"
      className={cn(
        "h-auto min-h-9 min-w-0 justify-start border-border/80 bg-card/50 px-3 py-1.5 text-start text-[13px] leading-relaxed wrap-anywhere whitespace-normal",
        className
      )}
      {...props}
    />
  )
}

type ChatModel = {
  id: string
  name: string
  description?: string
  group?: string
  disabled?: boolean
}
function ModelSelector({
  models,
  value,
  onValueChange,
}: {
  models: ChatModel[]
  value: string
  onValueChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const prefix = useId()
  const normalize = (s: string) => s.normalize("NFC").toLocaleLowerCase()
  const results = models.filter((m) =>
    normalize([m.name, m.description, m.group].join(" ")).includes(
      normalize(query.trim())
    )
  )
  const groups = [...new Set(results.map((m) => m.group ?? "모델"))]
  const selected = models.find((m) => m.id === value)
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setQuery("")
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="max-w-full min-w-0 gap-1.5 px-2 text-muted-foreground hover:text-foreground"
          aria-label={"모델: " + (selected?.name ?? "선택")}
        >
          <span className="truncate">{selected?.name ?? "모델 선택"}</span>
          <ChevronDown className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="grid max-h-(--radix-popover-content-available-height) w-72 max-w-[calc(100vw-2rem)] grid-rows-[auto_minmax(0,1fr)] gap-1.5 rounded-[var(--ui-radius-floating,20px)] p-2"
        aria-label="모델 선택"
      >
        <Input
          type="search"
          aria-label="모델 검색"
          placeholder="모델 검색"
          variant="secondary"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="max-h-56 space-y-1 overflow-y-auto overscroll-contain">
          {groups.map((group, index) => (
            <div
              role="group"
              aria-labelledby={prefix + "-" + index}
              key={group}
            >
              <div
                id={prefix + "-" + index}
                className="px-2 py-1 text-xs font-medium text-muted-foreground"
              >
                {group}
              </div>
              {results
                .filter((m) => (m.group ?? "모델") === group)
                .map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={m.disabled}
                    aria-pressed={value === m.id}
                    className="flex min-h-10 w-full items-center justify-between gap-2 rounded-[var(--ui-radius-control,12px)] px-2.5 py-1.5 text-start text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))] focus-visible:ring-inset enabled:hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60 aria-pressed:bg-secondary"
                    onClick={() => {
                      onValueChange(m.id)
                      setOpen(false)
                      setQuery("")
                    }}
                  >
                    <span className="grid min-w-0 gap-0.5 wrap-anywhere">
                      {m.name}
                      {m.description && (
                        <span className="text-xs text-muted-foreground">
                          {m.description}
                        </span>
                      )}
                    </span>
                    {value === m.id && (
                      <Check
                        className="size-4 shrink-0 text-[var(--ui-solid,var(--primary))]"
                        aria-hidden
                      />
                    )}
                  </button>
                ))}
            </div>
          ))}
          {!results.length && (
            <p className="p-2 text-sm text-muted-foreground">
              검색 결과가 없어요.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

type ChatEntry = { id: string; title: string; excerpt?: string; time?: string }
function ChatListView({
  items,
  active,
  onSelect,
  onRemove,
  className,
}: {
  items: ChatEntry[]
  active?: string
  onSelect: (id: string) => void
  onRemove?: (id: string) => void
  className?: string
}) {
  const [query, setQuery] = useState("")
  const search = useRef<HTMLInputElement>(null)
  const normalize = (s: string) => s.trim().normalize("NFC").toLocaleLowerCase()
  const results = items.filter((x) =>
    normalize(x.title + " " + (x.excerpt ?? "")).includes(normalize(query))
  )
  return (
    <div data-slot="chat-list-view" className={cn("w-full min-w-0", className)}>
      <label className="mb-2 flex items-center gap-2 rounded-[var(--ui-radius-control,12px)] border border-input/70 bg-[var(--ui-field,var(--card))] px-3 transition-[border-color,box-shadow] duration-(--ui-enter) focus-within:border-[var(--ui-focus,var(--ring))] focus-within:ring-2 focus-within:ring-[var(--ui-focus,var(--ring))]/20 motion-reduce:transition-none">
        <Search
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
        <input
          type="search"
          ref={search}
          aria-label="대화 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="대화 검색"
          className="h-(--ui-size-control) w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
        />
      </label>
      {results.length ? (
        <ul className="grid gap-0.5">
          {results.map((item) => (
            <li key={item.id} className="relative min-w-0">
              <button
                type="button"
                aria-current={active === item.id ? "true" : undefined}
                className={cn(
                  "flex w-full min-w-0 items-start gap-2.5 rounded-[var(--ui-radius-control,12px)] px-2.5 py-2.5 text-start transition-colors duration-(--ui-enter) outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))] focus-visible:ring-inset aria-current:bg-secondary motion-reduce:transition-none",
                  onRemove && "pe-10"
                )}
                onClick={() => onSelect(item.id)}
              >
                <MessageCircle
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 size-4 shrink-0 text-muted-foreground",
                    active === item.id &&
                      "text-[var(--ui-solid,var(--primary))]"
                  )}
                />
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="truncate text-[13px] leading-5 font-medium">
                    {item.title}
                  </span>
                  {item.excerpt && (
                    <span className="truncate text-xs text-muted-foreground">
                      {item.excerpt}
                    </span>
                  )}
                </span>
                {item.time && (
                  <span className="max-w-[4rem] shrink-0 truncate pt-0.5 text-[11px] text-muted-foreground">
                    {item.time}
                  </span>
                )}
              </button>
              {onRemove && (
                <Button
                  variant="ghost"
                  type="button"
                  size="icon-sm"
                  className="absolute end-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={item.title + " 제거"}
                  onClick={(event) => {
                    if (event.detail === 0) search.current?.focus()
                    onRemove(item.id)
                  }}
                >
                  <X />
                </Button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p
          role="status"
          className="py-6 text-center text-sm text-muted-foreground"
        >
          대화가 없어요.
        </p>
      )}
    </div>
  )
}
export { ChatListView, ModelSelector, PromptInput, PromptSuggestion }
export type { ChatEntry, ChatModel }
