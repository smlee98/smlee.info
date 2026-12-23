"use client"

import {
  Children,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { Check, Copy, LoaderCircle } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

function CodeBlock({
  code,
  language = "text",
  className,
}: {
  code: string
  language?: string
  className?: string
}) {
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle")
  return (
    <section
      data-slot="code-sample"
      className={cn(
        "min-w-0 overflow-hidden rounded-xl border bg-muted/65",
        className
      )}
    >
      <div className="flex items-center justify-between border-b px-3 py-1 text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
        {language}
        <Button
          variant="ghost"
          size="icon-xs"
          type="button"
          aria-label="코드 복사"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code)
              setStatus("done")
            } catch {
              setStatus("error")
            }
          }}
        >
          {status === "done" ? <Check /> : <Copy />}
        </Button>
      </div>
      <pre
        tabIndex={0}
        className="overflow-auto p-3 text-xs/6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <code>{code}</code>
      </pre>
      <span className="sr-only" role="status">
        {status === "done"
          ? "코드를 복사했어요."
          : status === "error"
            ? "복사하지 못했어요."
            : ""}
      </span>
    </section>
  )
}

function Markdown({
  children,
  className,
}: {
  children: string
  className?: string
}) {
  return (
    <div
      data-slot="chat-markdown"
      className={cn(
        "min-w-0 space-y-2.5 text-sm/6 wrap-anywhere [&_:is(h1,h2)]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_code]:font-mono [&_h1]:text-lg [&_h2]:text-base [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5",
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
              <div
                className="overflow-auto rounded-xl border"
                tabIndex={0}
                aria-label="마크다운 표"
                role="region"
              >
                <table className="min-w-full text-xs [&_td]:border-t [&_td]:p-2 [&_th]:bg-muted/70 [&_th]:p-2 [&_th]:text-start">
                  {contents}
                </table>
              </div>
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
                  language={child.props.className?.match(/language-(\S+)/)?.[1]}
                  code={child.props.children.replace(/\n$/, "")}
                />
              )
            return <pre className="overflow-auto">{contents}</pre>
          },
          code({ children: contents, className: name }) {
            return (
              <code
                className={cn(name, "rounded-sm bg-muted px-1 py-0.5 text-xs")}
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

function Loader({
  variant = "ring",
  label = "불러오는 중…",
  size = "sm",
  className,
  decorative = false,
  active = true,
}: {
  variant?: "ring" | "dots" | "pulse" | "skeleton"
  label?: string
  size?: "sm" | "lg"
  className?: string
  decorative?: boolean
  active?: boolean
}) {
  return (
    <span
      data-slot="chat-loader"
      role={decorative ? undefined : "status"}
      aria-hidden={decorative || undefined}
      className={cn(
        "inline-flex items-center gap-2 text-xs text-muted-foreground",
        className
      )}
    >
      {variant === "ring" ? (
        <LoaderCircle
          aria-hidden="true"
          className={cn(
            "text-[var(--ui-action,var(--primary))]",
            active && "motion-safe:animate-spin",
            size === "lg" ? "size-6" : "size-4"
          )}
        />
      ) : variant === "skeleton" ? (
        <span
          aria-hidden="true"
          className={cn(
            "grid w-36 gap-1.5",
            active && "motion-safe:animate-pulse"
          )}
        >
          <span className="h-2 rounded-full bg-foreground/10" />
          <span className="h-2 w-2/3 rounded-full bg-foreground/10" />
        </span>
      ) : (
        <span aria-hidden="true" className="inline-flex items-center gap-1">
          {(variant === "dots" ? [0, 130, 260] : [0]).map((n) => (
            <span
              key={n}
              className={cn(
                "rounded-full bg-[var(--ui-action,var(--primary))]",
                active && "motion-safe:animate-pulse",
                size === "lg" ? "size-2.5" : "size-1.5"
              )}
              style={{ animationDelay: n + "ms" }}
            />
          ))}
        </span>
      )}
      {!decorative && <span className="sr-only">{label}</span>}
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
          { duration: 1800, iterations: Infinity, easing: "linear" }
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
          "bg-linear-to-r from-foreground/80 via-foreground to-foreground/80 bg-size-[250%_100%] bg-clip-text text-transparent motion-reduce:bg-none motion-reduce:text-foreground forced-colors:bg-none forced-colors:text-foreground [[data-ui-motion=reduce]_&]:bg-none [[data-ui-motion=reduce]_&]:text-foreground",
        className
      )}
    >
      {children}
    </span>
  )
}
export { CodeBlock, Loader, Markdown, TextShimmer }
