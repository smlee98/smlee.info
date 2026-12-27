"use client"

import {
  useEffect,
  useLayoutEffect,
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
import { useChatCopy } from "@/hooks/use-chat-copy"
import { useSingleRequest } from "@/hooks/use-single-request"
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
  onRetry,
  children,
  className,
  ...props
}: ComponentProps<"div"> & {
  name: string
  description?: string
  progress?: number
  error?: string
  onRemove?: () => void
  onRetry?: () => void
}) {
  const dot = name.lastIndexOf(".")
  const ext = dot > 0 && name.length - dot <= 10 ? name.slice(dot) : ""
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
          className="flex min-w-0 text-[13px] leading-5 font-medium"
        >
          <span className="truncate">{ext ? name.slice(0, dot) : name}</span>
          {ext && <span className="shrink-0">{ext}</span>}
        </span>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
        {children}
        {error ? (
          <div className="flex flex-wrap items-center gap-x-2">
            <span
              role="status"
              className="text-xs text-[var(--ui-error-text,var(--destructive))]"
            >
              {error}
            </span>
            {onRetry && (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="px-0"
                onClick={onRetry}
              >
                다시 시도
              </Button>
            )}
          </div>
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
          "min-w-0 space-y-2 text-sm leading-6 wrap-anywhere break-keep [&_pre]:max-w-full [&_pre]:overflow-x-auto",
          speaker === "user"
            ? "max-w-[88%] rounded-(--ui-radius-surface) rounded-ee-lg bg-[color-mix(in_oklab,var(--ui-action,var(--primary))_8%,var(--card))] px-3.5 py-2 text-start whitespace-pre-wrap dark:bg-[color-mix(in_oklab,var(--ui-action,var(--primary))_14%,var(--card))]"
            : "max-w-prose flex-1 py-0.5"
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

function nearEnd(node: HTMLElement) {
  return node.scrollHeight - node.clientHeight - node.scrollTop < 4
}
function scrollToEnd(node: HTMLElement) {
  node.scrollTop = node.scrollHeight
  return node.scrollTop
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
  // Remember the exact destination. A scroll event can be delivered after a
  // newer reply has grown the content, even if the reader did not move.
  const followTop = useRef<number | null>(0)
  const loading = useRef<{
    anchor: HTMLElement | null
    position: number
    height: number
    trigger: HTMLButtonElement | null
  } | null>(null)
  const [jump, setJump] = useState(false)
  const { pending: busy, run } = useSingleRequest()
  const [historyResult, setHistoryResult] = useState<{ ok: boolean }>()
  useEffect(() => {
    const node = viewport.current
    if (turnId === undefined || !node) return
    followTop.current = scrollToEnd(node)
  }, [turnId])

  useEffect(() => {
    const node = viewport.current
    if (!node || !body.current) return
    const observer = new ResizeObserver(() => {
      if (loading.current && followTop.current === null) return
      if (followTop.current !== null) followTop.current = scrollToEnd(node)
      if (nearEnd(node)) {
        followTop.current = node.scrollTop
        setJump(false)
      }
    })
    observer.observe(body.current)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const loadEarlier = async (trigger: HTMLButtonElement) => {
    const node = viewport.current
    if (!onLoadEarlier || !node || loading.current) return
    // Hold the first existing message, not the height of a concurrent reply.
    const anchor = node.querySelector<HTMLElement>('[data-slot="chat-message"]')
    loading.current = {
      anchor,
      position: anchor?.offsetTop ?? 0,
      height: node.scrollHeight,
      trigger: node.ownerDocument.activeElement === trigger ? trigger : null,
    }
    followTop.current = null
    setHistoryResult(undefined)
    const outcome = await run(onLoadEarlier, { restoreFocusOnError: false })
    if (outcome) setHistoryResult({ ok: outcome.ok })
  }

  useLayoutEffect(() => {
    const node = viewport.current
    const load = loading.current
    if (!node || !load || !historyResult || busy) return
    loading.current = null

    // An explicit jump or a new turn supersedes loading history.
    if (followTop.current !== null) scrollToEnd(node)
    else if (historyResult.ok) {
      node.scrollTop += load.anchor?.isConnected
        ? load.anchor.offsetTop - load.position
        : Math.max(0, node.scrollHeight - load.height)
    }
    followTop.current = nearEnd(node) ? node.scrollTop : null
    setJump(followTop.current === null)

    const { trigger } = load
    const { activeElement, body } = node.ownerDocument
    if (!trigger || (activeElement !== body && activeElement !== trigger))
      return
    // The history button may have scrolled above the preserved reading position.
    const bounds = node.getBoundingClientRect()
    const rect = trigger.getBoundingClientRect()
    const visible =
      trigger.isConnected &&
      rect.top >= bounds.top &&
      rect.bottom <= bounds.bottom
    const target = visible ? trigger : node
    target.focus({ preventScroll: true })
  }, [busy, historyResult])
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
          "max-h-72 overflow-auto overscroll-contain rounded-(--ui-radius-control) px-1 py-2 outline-none [overflow-anchor:none] focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))] focus-visible:ring-inset",
          viewportClassName
        )}
        onScroll={(e) => {
          const n = e.currentTarget
          if (n.scrollTop === followTop.current && !nearEnd(n)) return
          followTop.current = nearEnd(n) ? n.scrollTop : null
          setJump(followTop.current === null)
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
              onClick={(event) => void loadEarlier(event.currentTarget)}
            >
              이전 기록 보기
            </Button>
          )}
          {historyResult?.ok === false && (
            <p
              role="status"
              className="text-xs text-[var(--ui-error-text,var(--destructive))]"
            >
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
          className="absolute start-1/2 bottom-2 z-10 -translate-x-1/2 border-border/70 bg-card shadow-(--ui-shadow-card) rtl:translate-x-1/2"
          aria-label="최근 메시지로 이동"
          onClick={() => {
            if (viewport.current) {
              viewport.current.focus({ preventScroll: true })
              followTop.current = scrollToEnd(viewport.current)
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
  onCopySuccess,
  onRetry,
  feedback,
  onFeedback,
}: {
  text: string
  onCopySuccess?: () => void
  onRetry?: () => void
  feedback?: "up" | "down" | null
  onFeedback?: (value: "up" | "down" | null) => void
}) {
  const { status, copy, reset } = useChatCopy(text, 1700, onCopySuccess)
  const copied = status === "done"
  const message =
    status === "error"
      ? "복사하지 못했어요."
      : copied && !onCopySuccess
        ? "복사했어요."
        : ""
  return (
    <div
      data-slot="chat-message-actions"
      role="group"
      aria-label="응답 작업"
      className="-ms-2 flex min-h-8 flex-wrap items-center gap-0.5 text-muted-foreground pointer-coarse:[&_button]:size-9 [&_button:hover]:text-foreground [&_svg]:size-3.5"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="응답 복사"
        title={message || "응답 복사"}
        onClick={copy}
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
            reset()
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
      {message && (
        <span
          role="status"
          className={copied ? "sr-only" : "ms-1 text-xs text-destructive"}
        >
          {message}
        </span>
      )}
    </div>
  )
}

function ChatSource({
  name,
  href,
  citation,
  domain,
  onOpenChange,
  children,
}: {
  name: string
  href: string
  citation?: number
  domain?: string
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}) {
  const safe = /^(https?:\/\/|\/(?![\\/])|#)/i.test(href)
  return (
    <Popover onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="tertiary"
          size="xs"
          aria-label={citation ? citation + "번 인용 · " + name : name}
          className={cn(
            "h-8 max-w-full gap-1.5 rounded-lg px-2 text-muted-foreground hover:text-foreground",
            citation &&
              "mx-0.5 size-6 rounded-full px-0 align-middle text-[11px] tabular-nums"
          )}
        >
          {citation ?? (
            <>
              <Globe aria-hidden />
              <span className="truncate">{name}</span>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        collisionPadding={12}
        className="max-w-[min(18rem,85vw)] space-y-1.5 rounded-(--ui-radius-floating) p-4 text-sm wrap-anywhere"
      >
        <div className="font-semibold wrap-anywhere">
          {name}
          {domain && (
            <p className="text-xs font-normal text-muted-foreground">
              {domain}
            </p>
          )}
        </div>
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
  /** Omit for tool information that is not itself an execution. */
  status?: WorkStatus
  children?: ReactNode
}) {
  return (
    <WorkDisclosure label={name} status={status} showStatus>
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
