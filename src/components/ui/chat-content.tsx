"use client"

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"
import {
  ArrowDown,
  Copy,
  ExternalLink,
  FileText,
  Link,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { WorkDisclosure, type WorkStatus } from "@/components/ui/agent-progress"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Progress } from "@/components/ui/progress"

function ChatAttachment({
  name,
  description,
  progress,
  error,
  onRemove,
  children,
  className,
  ...props
}: ComponentProps<"div"> & {
  name: string
  description?: string
  progress?: number
  error?: string
  onRemove?: () => void
}) {
  return (
    <div
      data-slot="chat-attachment"
      className={cn(
        "flex min-w-0 items-start gap-2 rounded-xl border border-border/70 bg-card p-2",
        className
      )}
      {...props}
    >
      <FileText
        aria-hidden="true"
        className="mt-1 size-4 shrink-0 text-muted-foreground"
      />
      <div className="grid min-w-0 flex-1 gap-0.5">
        <span title={name} className="truncate text-xs font-medium">
          {name}
        </span>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
        {children}
        {error ? (
          <span role="status" className="text-xs text-destructive">
            {error}
          </span>
        ) : (
          typeof progress === "number" && (
            <Progress
              aria-label={name + " 업로드 진행률"}
              value={Math.min(100, Math.max(0, progress))}
              max={100}
              className="h-1 w-full"
            />
          )
        )}
      </div>
      {onRemove && (
        <Button
          type="button"
          size="icon-xs"
          variant="ghost"
          aria-label={name + " 제거"}
          onClick={onRemove}
        >
          <X />
        </Button>
      )}
    </div>
  )
}

function ChatMessage({
  speaker,
  roleName,
  streaming,
  failed,
  className,
  children,
  ...props
}: ComponentProps<"article"> & {
  speaker: "assistant" | "user"
  roleName?: string
  streaming?: boolean
  failed?: boolean
}) {
  const name = roleName ?? (speaker === "user" ? "나" : "AI")
  return (
    <article
      data-slot="chat-message"
      data-speaker={speaker}
      aria-label={name}
      className={cn(
        "flex min-w-0 items-start gap-2",
        speaker === "user" && "justify-end",
        className
      )}
      {...props}
    >
      {speaker === "assistant" && (
        <span
          aria-hidden="true"
          className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground"
        >
          {name.slice(0, 2)}
        </span>
      )}
      <div
        aria-busy={streaming || undefined}
        className={cn(
          "min-w-0 space-y-2 text-sm leading-relaxed wrap-anywhere",
          speaker === "user"
            ? "max-w-[88%] rounded-2xl rounded-ee-lg bg-[color-mix(in_oklab,var(--ui-action,var(--primary))_7%,var(--background))] px-3 py-2"
            : "flex-1 py-0.5"
        )}
      >
        {children}
        {failed && (
          <p role="status" className="text-xs text-destructive">
            응답을 완료하지 못했어요.
          </p>
        )}
      </div>
    </article>
  )
}

function ChatConversation({
  children,
  label = "대화",
  className,
  onLoadEarlier,
  ...props
}: ComponentProps<"div"> & {
  label?: string
  onLoadEarlier?: () => Promise<void> | void
}) {
  const viewport = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const atEnd = useRef(true)
  const loading = useRef(false)
  const [jump, setJump] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  useEffect(() => {
    const node = viewport.current
    if (!node || !body.current) return
    const observer = new ResizeObserver(() => {
      if (atEnd.current && !loading.current) node.scrollTop = node.scrollHeight
    })
    observer.observe(body.current)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const loadEarlier = async () => {
    const node = viewport.current
    if (!onLoadEarlier || !node || loading.current) return
    loading.current = true
    setBusy(true)
    setError(false)
    const old = node.scrollHeight,
      top = node.scrollTop
    try {
      await onLoadEarlier()
      requestAnimationFrame(() => {
        node.scrollTop = top + Math.max(0, node.scrollHeight - old)
      })
    } catch {
      setError(true)
    } finally {
      loading.current = false
      setBusy(false)
    }
  }
  return (
    <div
      data-slot="chat-conversation"
      className={cn("relative min-w-0 rounded-2xl border bg-card", className)}
      {...props}
    >
      <div
        ref={viewport}
        role="log"
        aria-label={label}
        tabIndex={0}
        aria-live="off"
        className="rounded-inherit max-h-60 overflow-auto p-3 outline-none [overflow-anchor:none] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        onScroll={(e) => {
          const n = e.currentTarget
          atEnd.current = n.scrollHeight - n.clientHeight - n.scrollTop < 36
          setJump(!atEnd.current)
        }}
      >
        <div ref={body} className="space-y-3">
          {onLoadEarlier && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              loading={busy}
              onClick={() => void loadEarlier()}
            >
              이전 기록 보기
            </Button>
          )}
          {error && (
            <p role="status" className="text-xs text-destructive">
              이전 기록을 불러오지 못했어요.
            </p>
          )}
          {children}
        </div>
      </div>
      {jump && (
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          className="absolute right-3 bottom-2 bg-card shadow-md"
          aria-label="최근 메시지로 이동"
          onClick={() => {
            if (viewport.current) {
              atEnd.current = true
              viewport.current.scrollTop = viewport.current.scrollHeight
              setJump(false)
            }
          }}
        >
          <ArrowDown />
        </Button>
      )}
    </div>
  )
}

function ChatMessageActions({
  text,
  onRetry,
  feedback,
  onFeedback,
}: {
  text: string
  onRetry?: () => void
  feedback?: "up" | "down" | null
  onFeedback?: (value: "up" | "down" | null) => void
}) {
  const [status, setStatus] = useState("")
  return (
    <div
      data-slot="chat-message-actions"
      role="group"
      aria-label="응답 작업"
      className="flex flex-wrap items-center gap-0.5 text-muted-foreground"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="응답 복사"
        title="응답 복사"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text)
            setStatus("복사했어요.")
          } catch {
            setStatus("복사하지 못했어요.")
          }
        }}
      >
        <Copy />
      </Button>
      {onRetry && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="다시 생성"
          title="다시 생성"
          onClick={onRetry}
        >
          <RotateCcw />
        </Button>
      )}
      {onFeedback &&
        (["up", "down"] as const).map((value) => {
          const Icon = value === "up" ? ThumbsUp : ThumbsDown
          const label = value === "up" ? "도움이 됨" : "도움이 되지 않음"
          return (
            <Button
              key={value}
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={label}
              title={label}
              aria-pressed={feedback === value}
              className="aria-pressed:bg-muted aria-pressed:text-foreground"
              onClick={() => onFeedback(feedback === value ? null : value)}
            >
              <Icon />
            </Button>
          )
        })}
      <span role="status" className="sr-only">
        {status}
      </span>
    </div>
  )
}

function ChatSource({
  name,
  href,
  children,
}: {
  name: string
  href: string
  children?: ReactNode
}) {
  const safe = /^(https?:\/\/|\/(?![\\/])|#)/i.test(href)
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="tertiary"
          size="xs"
          className="max-w-full"
        >
          <Link />
          <span className="truncate">{name}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="max-w-[min(18rem,85vw)] space-y-2 text-sm">
        <div className="font-semibold wrap-anywhere">{name}</div>
        <div className="text-muted-foreground">{children}</div>
        {safe && (
          <a
            href={href}
            className="inline-flex items-center gap-1 underline underline-offset-4"
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
          >
            출처 열기 <ExternalLink aria-hidden="true" className="size-3" />
          </a>
        )}
      </PopoverContent>
    </Popover>
  )
}

function ChatTool({
  name,
  status,
  children,
}: {
  name: string
  status: WorkStatus
  children?: ReactNode
}) {
  return (
    <WorkDisclosure
      label={name}
      status={status}
      className="rounded-xl bg-muted/30"
    >
      {children}
    </WorkDisclosure>
  )
}
export {
  ChatAttachment,
  ChatConversation,
  ChatMessage,
  ChatMessageActions,
  ChatSource,
  ChatTool,
}
