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
  Check,
  Copy,
  ExternalLink,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Globe,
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

function AttachmentIcon({ name }: { name: string }) {
  if (/\.(avif|gif|jpe?g|png|svg|webp)$/i.test(name))
    return <FileImage className="size-4" />
  if (/\.(csv|xlsx?|ods)$/i.test(name))
    return <FileSpreadsheet className="size-4" />
  if (/\.(html|css|js|jsx|json|ts|tsx|py)$/i.test(name))
    return <FileCode2 className="size-4" />
  return <FileText className="size-4" />
}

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
        "flex w-fit max-w-full min-w-0 items-start gap-2.5 rounded-(--ui-radius-control) bg-muted/80 p-2 text-foreground",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-lg bg-card text-muted-foreground shadow-(--ui-shadow-field)"
      >
        <AttachmentIcon name={name} />
      </span>
      <div className="grid min-h-8 min-w-0 flex-1 content-center gap-0.5 wrap-anywhere">
        <span
          title={name}
          className="truncate text-[13px] leading-4 font-medium"
        >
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
              className="mt-1 h-1 w-full"
            />
          )
        )}
      </div>
      {onRemove && (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          className="-me-1 text-muted-foreground hover:text-foreground"
          aria-label={name + " 제거"}
          onClick={onRemove}
        >
          <X className="size-3.5" />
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
        "flex min-w-0 items-start",
        speaker === "user" && "justify-end",
        className
      )}
      {...props}
    >
      <div
        aria-busy={streaming || undefined}
        className={cn(
          "min-w-0 space-y-2 text-sm leading-6 wrap-anywhere break-keep",
          speaker === "user"
            ? "max-w-[88%] rounded-(--ui-radius-surface) rounded-ee-lg bg-[color-mix(in_oklab,var(--ui-action,var(--primary))_8%,var(--card))] px-3.5 py-2 text-start whitespace-pre-wrap dark:bg-[color-mix(in_oklab,var(--ui-action,var(--primary))_14%,var(--card))]"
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
  viewportClassName,
  turnId,
  ...props
}: ComponentProps<"div"> & {
  label?: string
  viewportClassName?: string
  turnId?: number | string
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
    if (turnId === undefined || !node) return
    atEnd.current = true
    node.scrollTop = node.scrollHeight
  }, [turnId])

  useEffect(() => {
    const node = viewport.current
    if (!node || !body.current) return
    const observer = new ResizeObserver(() => {
      if (loading.current) return
      if (atEnd.current) node.scrollTop = node.scrollHeight
      if (node.scrollHeight - node.clientHeight - node.scrollTop < 2) {
        atEnd.current = true
        setJump(false)
      }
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
      className={cn("relative min-w-0", className)}
      {...props}
    >
      <div
        ref={viewport}
        role="log"
        aria-label={label}
        tabIndex={0}
        aria-live="off"
        className={cn(
          "max-h-72 overflow-auto rounded-(--ui-radius-control) px-1 py-2 outline-none [overflow-anchor:none] focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))] focus-visible:ring-inset",
          viewportClassName
        )}
        onScroll={(e) => {
          const n = e.currentTarget
          atEnd.current = n.scrollHeight - n.clientHeight - n.scrollTop < 36
          setJump(!atEnd.current)
        }}
      >
        <div ref={body} className="space-y-4">
          {onLoadEarlier && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mx-auto flex text-muted-foreground hover:text-foreground"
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
          className="absolute start-1/2 bottom-2 -translate-x-1/2 border-border/70 bg-card shadow-(--ui-shadow-card) rtl:translate-x-1/2"
          aria-label="최근 메시지로 이동"
          onClick={() => {
            if (viewport.current) {
              atEnd.current = true
              viewport.current.focus({ preventScroll: true })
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
  const reset = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(reset.current), [])
  const copied = status === "복사했어요."
  return (
    <div
      data-slot="chat-message-actions"
      role="group"
      aria-label="응답 작업"
      className="-ms-2 flex flex-wrap items-center gap-0.5 text-muted-foreground [&_button:hover]:text-foreground [&_svg]:size-3.5"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="응답 복사"
        title={status || "응답 복사"}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text)
            setStatus("복사했어요.")
          } catch {
            setStatus("복사하지 못했어요.")
          }
          window.clearTimeout(reset.current)
          reset.current = window.setTimeout(() => setStatus(""), 1700)
        }}
      >
        {copied ? (
          <Check className="text-[var(--ui-secondary-fg,var(--foreground))]" />
        ) : (
          <Copy />
        )}
      </Button>
      {onRetry && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="다시 생성"
          title="다시 생성"
          onClick={() => {
            setStatus("")
            onRetry()
          }}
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
              className="aria-pressed:bg-secondary aria-pressed:text-[var(--ui-secondary-fg,var(--foreground))]"
              onClick={() => onFeedback(feedback === value ? null : value)}
            >
              <Icon
                className={feedback === value ? "fill-current" : undefined}
              />
            </Button>
          )
        })}
      <span
        role="status"
        className={copied ? "sr-only" : "ms-1 text-xs text-destructive"}
      >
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
          className="h-7 max-w-full gap-1.5 rounded-lg px-2 text-muted-foreground hover:text-foreground"
        >
          <Globe aria-hidden />
          <span className="truncate">{name}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="max-w-[min(18rem,85vw)] space-y-1.5 rounded-(--ui-radius-floating) p-4 text-sm wrap-anywhere">
        <div className="font-semibold wrap-anywhere">{name}</div>
        <div className="text-muted-foreground">{children}</div>
        {safe && (
          <a
            href={href}
            className="mt-1 inline-flex items-center gap-1 text-[13px] font-medium text-[var(--ui-secondary-fg,var(--foreground))] hover:underline"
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
    <WorkDisclosure label={name} status={status}>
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
