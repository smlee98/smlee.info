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
  Bot,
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
        "w-full rounded-2xl border border-border/70 bg-card p-2 transition-[border-color,box-shadow] duration-(--ui-enter) focus-within:border-[var(--ui-focus,var(--ring))] focus-within:ring-2 focus-within:ring-[var(--ui-focus,var(--ring))]/25 motion-reduce:transition-none",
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
      {children}
      <textarea
        className="block min-h-12 w-full resize-y rounded-xl bg-transparent px-2 py-1.5 text-base leading-relaxed outline-none placeholder:text-muted-foreground sm:text-sm"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        aria-label={label}
        placeholder={label}
        disabled={disabled}
        rows={2}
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
      <div className="flex flex-wrap items-center justify-end gap-1">
        {onAttach && (
          <Button
            type="button"
            variant="tertiary"
            size="icon-sm"
            aria-label="파일 첨부"
            disabled={disabled}
            className="me-auto"
            onClick={onAttach}
          >
            <Paperclip />
          </Button>
        )}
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
            <Square />
          </Button>
        ) : (
          <Button
            key="send"
            type="submit"
            size="icon-sm"
            aria-label="메시지 보내기"
            loading={pending}
            disabled={blocked}
          >
            <ArrowUp />
          </Button>
        )}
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
        "h-auto min-h-10 min-w-0 justify-start rounded-xl px-3 py-2 text-start text-xs leading-relaxed wrap-anywhere whitespace-normal",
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
          className="max-w-full"
          aria-label={"모델: " + (selected?.name ?? "선택")}
        >
          <Bot className="text-[var(--ui-action,var(--primary))]" />
          <span className="truncate">{selected?.name ?? "모델 선택"}</span>
          <ChevronDown />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="max-w-[min(20rem,85vw)] space-y-2 rounded-2xl p-2"
        aria-label="모델 선택"
      >
        <Input
          type="search"
          aria-label="모델 검색"
          placeholder="모델 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="max-h-52 overflow-auto">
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
                    className="flex w-full items-center justify-between gap-1 rounded-lg p-2 text-start text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:opacity-50"
                    onClick={() => {
                      onValueChange(m.id)
                      setOpen(false)
                      setQuery("")
                    }}
                  >
                    <span className="grid gap-0.5">
                      {m.name}
                      {m.description && (
                        <span className="text-xs text-muted-foreground">
                          {m.description}
                        </span>
                      )}
                    </span>
                    {value === m.id && <Check className="size-4 shrink-0" />}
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
  const normalize = (s: string) => s.trim().normalize("NFC").toLocaleLowerCase()
  const results = items.filter((x) =>
    normalize(x.title + " " + (x.excerpt ?? "")).includes(normalize(query))
  )
  return (
    <div data-slot="chat-list-view" className={cn("w-full min-w-0", className)}>
      <label className="mb-2 flex items-center gap-2 rounded-xl border bg-card px-2.5 focus-within:ring-2 focus-within:ring-ring">
        <Search
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
        <input
          type="search"
          aria-label="대화 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="대화 검색"
          className="h-9 w-full min-w-0 text-sm outline-none"
        />
      </label>
      {results.length ? (
        <ul className="divide-y">
          {results.map((item) => (
            <li key={item.id} className="flex items-center gap-1">
              <button
                type="button"
                aria-current={active === item.id ? "true" : undefined}
                className="flex min-w-0 flex-1 items-start gap-2 rounded-xl px-2 py-2 text-start hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-current:bg-muted aria-current:text-[var(--ui-secondary-fg,var(--foreground))]"
                onClick={() => onSelect(item.id)}
              >
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span className="grid min-w-0 flex-1">
                  <span className="truncate text-xs font-medium">
                    {item.title}
                  </span>
                  {item.excerpt && (
                    <span className="truncate text-xs text-muted-foreground">
                      {item.excerpt}
                    </span>
                  )}
                </span>
                {item.time && (
                  <span className="max-w-[3rem] shrink-0 truncate text-[10px] text-muted-foreground">
                    {item.time}
                  </span>
                )}
              </button>
              {onRemove && (
                <Button
                  variant="ghost"
                  type="button"
                  size="icon-xs"
                  aria-label={item.title + " 제거"}
                  onClick={() => onRemove(item.id)}
                >
                  <X />
                </Button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-5 text-center text-xs text-muted-foreground">
          대화가 없어요.
        </p>
      )}
    </div>
  )
}
export { ChatListView, ModelSelector, PromptInput, PromptSuggestion }
export type { ChatEntry, ChatModel }
