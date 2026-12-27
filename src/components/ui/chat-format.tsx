"use client"

import {
  Children,
  isValidElement,
  useEffect,
  useRef,
  type ReactNode,
} from "react"
import { Check, Copy, LoaderCircle, Search } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"
import { useChatCopy } from "@/hooks/use-chat-copy"
import { Button } from "@/components/ui/button"
import { ScrollShadow, useScrollMask } from "@/components/ui/scroll-shadow"

function CodeBlock({
  code,
  language = "text",
  className,
  onCopySuccess,
}: {
  code: string
  language?: string
  className?: string
  onCopySuccess?: () => void
}) {
  const { status, copy } = useChatCopy(code, 2000, onCopySuccess)
  const announceSuccess = status === "done" && !onCopySuccess
  const { content, maskImage } = useScrollMask<HTMLElement>("horizontal", 24)

  return (
    <section
      data-slot="code-sample"
      className={cn(
        "min-w-0 overflow-hidden rounded-(--ui-radius-control) border border-border/70 bg-muted/45",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/65 px-2.5 py-1.5 sm:px-3">
        <span className="min-w-0 truncate font-mono text-xs text-muted-foreground">
          {language}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="min-w-24 shrink-0 px-2 text-muted-foreground hover:text-foreground"
          type="button"
          aria-label="코드 복사"
          onClick={copy}
        >
          {status === "done" ? <Check /> : <Copy />}
          {announceSuccess
            ? "복사했어요"
            : status === "error"
              ? "다시 복사"
              : "복사"}
        </Button>
      </div>
      <pre
        tabIndex={0}
        aria-label={language + " 코드"}
        style={{ maskImage }}
        className="max-w-full overflow-auto overscroll-x-contain px-3 py-3 font-mono text-xs/[1.7] whitespace-pre outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-4"
      >
        <code ref={content} className="block w-max min-w-full">
          {code}
        </code>
      </pre>
      {(announceSuccess || status === "error") && (
        <span className="sr-only" role="status">
          {announceSuccess ? "코드를 복사했어요." : "복사하지 못했어요."}
        </span>
      )}
    </section>
  )
}

function Markdown({
  children,
  className,
  onCopySuccess,
}: {
  children: string
  className?: string
  onCopySuccess?: () => void
}) {
  return (
    <div
      data-slot="chat-markdown"
      className={cn(
        "min-w-0 space-y-3 text-sm/6 wrap-anywhere [&_:is(h1,h2,h3,h4,h5,h6)]:leading-snug [&_:is(h1,h2,h3,h4,h5,h6)]:font-semibold [&_:is(h1,h2,h3,h4,h5,h6)]:tracking-tight [&_a]:rounded-sm [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:decoration-foreground/45 [&_a]:underline-offset-4 [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-ring [&_a:hover]:decoration-current [&_blockquote]:border-s-2 [&_blockquote]:border-border [&_blockquote]:ps-3 [&_blockquote]:text-muted-foreground [&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base [&_hr]:border-border/70 [&_li+li]:mt-0.5 [&_li::marker]:text-muted-foreground [&_li>ol]:mt-1 [&_li>ul]:mt-1 [&_ol]:list-decimal [&_ol]:ps-5 [&_ul]:list-disc [&_ul]:ps-5 [&_ul_ul]:list-[circle]",
        className
      )}
    >
      <ReactMarkdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        disallowedElements={["img"]}
        components={{
          table({ children: contents }) {
            return (
              <ScrollShadow
                orientation="horizontal"
                size={22}
                className="overscroll-x-contain rounded-(--ui-radius-control) border border-border/70 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                tabIndex={0}
                aria-label="마크다운 표"
                role="region"
              >
                <table className="w-max min-w-full text-xs/5 [&_td]:max-w-72 [&_td]:border-t [&_td]:border-border/75 [&_td]:px-3 [&_td]:py-2 [&_th]:bg-muted/65 [&_th]:px-3 [&_th]:py-2 [&_th]:text-start [&_th]:font-semibold">
                  {contents}
                </table>
              </ScrollShadow>
            )
          },
          pre({ children: contents }) {
            const child = Children.toArray(contents)[0]
            if (
              isValidElement<{ className?: string; children?: ReactNode }>(
                child
              ) &&
              typeof child.props.children === "string"
            )
              return (
                <CodeBlock
                  onCopySuccess={onCopySuccess}
                  language={child.props.className?.match(/language-(\S+)/)?.[1]}
                  code={child.props.children.replace(/\n$/, "")}
                />
              )
            return <pre className="overflow-auto">{contents}</pre>
          },
          code({ children: contents, className: name }) {
            return (
              <code
                className={cn(
                  name,
                  "rounded-sm bg-muted px-1.5 py-0.5 text-[0.85em]"
                )}
              >
                {contents}
              </code>
            )
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}

const quietMotion = "[[data-ui-motion=reduce]_&]:animate-none"

function Loader({
  variant = "ring",
  label = "불러오는 중…",
  size = "sm",
  className,
  decorative = false,
  active = true,
}: {
  variant?: "ring" | "dots" | "pulse" | "skeleton" | "radial" | "search"
  label?: string
  size?: "sm" | "lg"
  className?: string
  decorative?: boolean
  active?: boolean
}) {
  return (
    <span
      data-slot="chat-loader"
      data-variant={variant}
      data-active={active ? "" : undefined}
      role={decorative ? undefined : "status"}
      aria-hidden={decorative || undefined}
      className={cn(
        "inline-flex max-w-full items-center gap-2 text-xs text-muted-foreground",
        size === "lg" ? "h-6" : "h-5",
        className
      )}
    >
      {variant === "ring" ? (
        <LoaderCircle
          aria-hidden="true"
          className={cn(
            "stroke-[1.7]",
            active && "motion-safe:animate-[spin_1.1s_linear_infinite]",
            quietMotion,
            size === "lg" ? "size-6" : "size-4"
          )}
        />
      ) : variant === "radial" ? (
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className={cn(
            size === "lg" ? "size-6" : "size-[18px]",
            active && "motion-safe:animate-[spin_900ms_steps(12)_infinite]",
            quietMotion
          )}
        >
          {Array.from({ length: 12 }, (_, index) => (
            <path
              key={index}
              d="M12 2v4"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              opacity={0.18 + index * 0.074}
              transform={"rotate(" + index * 30 + " 12 12)"}
            />
          ))}
        </svg>
      ) : variant === "search" ? (
        <Search
          aria-hidden
          className={cn(
            size === "lg" ? "size-6" : "size-[18px]",
            active && "motion-safe:animate-[pulse_1.4s_ease-in-out_infinite]",
            quietMotion
          )}
        />
      ) : variant === "skeleton" ? (
        <span
          aria-hidden="true"
          className={cn(
            "grid w-36 max-w-full gap-1.5",
            active && "motion-safe:animate-pulse",
            quietMotion
          )}
        >
          <span className="h-2 rounded-full bg-foreground/10" />
          <span className="h-2 w-2/3 rounded-full bg-foreground/10" />
        </span>
      ) : (
        <span aria-hidden="true" className="inline-flex items-center gap-1">
          {(variant === "dots" ? [0, 160, 320] : [0]).map((n) => (
            <span
              key={n}
              className={cn(
                "rounded-full bg-current",
                active &&
                  "motion-safe:animate-[pulse_1.65s_ease-in-out_infinite]",
                quietMotion,
                size === "lg" ? "size-2.5" : "size-1.5"
              )}
              style={{ animationDelay: n + "ms" }}
            />
          ))}
        </span>
      )}
      {!decorative && (
        <span className={variant === "search" ? "truncate" : "sr-only"}>
          {label}
        </span>
      )}
    </span>
  )
}

function TextShimmer({
  active = true,
  children,
  className,
}: {
  active?: boolean
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const node = ref.current
    if (!node || !active || !node.animate) return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const scope = node.closest("[data-ui-motion]")
    let animation: Animation | undefined
    const update = () => {
      animation?.cancel()
      if (
        !media.matches &&
        scope?.getAttribute("data-ui-motion") !== "reduce"
      ) {
        animation = node.animate(
          [{ backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0" }],
          { duration: 2100, iterations: Infinity, easing: "linear" }
        )
      }
    }
    update()
    const observer = scope ? new MutationObserver(update) : undefined
    if (scope)
      observer?.observe(scope, {
        attributes: true,
        attributeFilter: ["data-ui-motion"],
      })
    media.addEventListener("change", update)
    return () => {
      observer?.disconnect()
      media.removeEventListener("change", update)
      animation?.cancel()
    }
  }, [active])
  return (
    <span
      ref={ref}
      data-slot="text-shimmer"
      className={cn(
        "inline-block text-foreground",
        active &&
          "bg-linear-to-r from-foreground/85 via-[var(--ui-secondary-fg,var(--foreground))] to-foreground/85 bg-size-[260%_100%] bg-clip-text [background-position:100%_0] text-transparent motion-reduce:bg-none motion-reduce:text-foreground forced-colors:bg-none forced-colors:text-foreground [[data-ui-motion=reduce]_&]:bg-none [[data-ui-motion=reduce]_&]:text-foreground",
        className
      )}
    >
      {children}
    </span>
  )
}
export { CodeBlock, Loader, Markdown, TextShimmer }
