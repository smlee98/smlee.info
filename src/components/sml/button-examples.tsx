"use client"

import { useEffect, useRef, useState } from "react"
import {
  Check,
  ChevronDown,
  CircleX,
  Copy,
  FilePenLine,
  RotateCcw,
  Send,
} from "lucide-react"
import { toast } from "sonner"

import { usePendingFocus } from "@/hooks/use-pending-focus"
import { useToastOptions } from "@/hooks/use-toast-options"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"
import { CloseButton } from "@/components/ui/close-button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LoadingDots } from "@/components/ui/lab-feedback"
import { Button } from "@/components/sml/button"

export function ButtonExample({
  variant = "default",
  size = "lg",
  loading = false,
  radius = "default",
  disabled = false,
  onLoadingChange,
}: {
  variant?: React.ComponentProps<typeof Button>["variant"]
  size?: "sm" | "default" | "lg"
  loading?: boolean
  radius?: "default" | "round" | "square"
  disabled?: boolean
  onLoadingChange?: (next: boolean) => void
} = {}) {
  const [version, saveVersion] = useState(1)
  const [pending, setPending] = useState(false)
  const [complete, setComplete] = useState(false)
  const request = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(
    () => () => {
      clearTimeout(request.current)
      clearTimeout(reset.current)
    },
    []
  )

  function save() {
    if (request.current !== undefined || loading) return
    setPending(true)
    onLoadingChange?.(true)
    setComplete(false)
    request.current = setTimeout(() => {
      clearTimeout(reset.current)
      request.current = undefined
      setPending(false)
      setComplete(true)
      saveVersion((v) => v + 1)
      reset.current = setTimeout(() => setComplete(false), 420)
      toast.success("변경사항을 저장했어요.")
      onLoadingChange?.(false)
    }, 720)
  }
  return (
    <div className="flex w-full max-w-72 flex-wrap items-center justify-center gap-x-4 gap-y-4">
      <span className="flex items-center gap-2.5">
        <FilePenLine aria-hidden className="text-muted-foreground" size={19} />
        <span className="text-[15px] font-semibold">
          회의록{" "}
          <span className="ms-1 text-sm font-medium text-muted-foreground tabular-nums">
            v{version}
          </span>
        </span>
      </span>
      <Button
        type="button"
        aria-label="변경사항 저장"
        variant={variant}
        size={size}
        className={size === "lg" ? "min-w-40" : "min-w-36"}
        style={{
          borderRadius:
            radius === "round" ? 999 : radius === "square" ? 4 : undefined,
        }}
        aria-busy={pending || loading}
        disabled={disabled || pending}
        loading={loading && !pending}
        onClick={save}
      >
        <span className="inline-grid">
          <span
            className={
              pending || complete
                ? "invisible [grid-area:1/1]"
                : "[grid-area:1/1]"
            }
          >
            변경사항 저장
          </span>
          {pending && <LoadingDots className="[grid-area:1/1]" />}
          {complete && (
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="m-auto size-5 fill-none stroke-current stroke-[2.6] [grid-area:1/1]"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d="M5 12l4 4 10-10"
                pathLength="1"
                strokeDasharray="1"
                className="motion-safe:animate-in motion-safe:duration-200 motion-safe:zoom-in-50"
              />
            </svg>
          )}
        </span>
      </Button>
    </div>
  )
}

export function SplitExample() {
  const [scope, setScope] = useState("PDF")
  const toastOptions = useToastOptions()
  return (
    <ButtonGroup aria-label="내보내기">
      <Button
        size="lg"
        onClick={() =>
          toast.success(scope + " 파일을 준비했어요.", toastOptions())
        }
      >
        {scope} 내보내기
      </Button>
      <ButtonGroupSeparator className="bg-white/40" />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="lg" className="px-3" aria-label="파일 형식">
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {["PDF", "CSV"].map((s) => (
            <DropdownMenuItem key={s} onSelect={() => setScope(s)}>
              {s}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}

export function CloseExample() {
  const [open, setOpen] = useState(true)
  const trigger = useRef<HTMLButtonElement>(null)
  const dismiss = useRef<HTMLButtonElement>(null)
  return (
    <div
      className={
        open
          ? "flex items-center gap-3 rounded-xl bg-muted px-3 py-1 text-[15px]"
          : undefined
      }
    >
      {open && <span className="ps-1 break-keep">변경 사항을 저장했어요.</span>}
      <Button
        className={open ? "hidden" : undefined}
        ref={trigger}
        variant="outline"
        onClick={() => {
          setOpen(true)
          requestAnimationFrame(() => dismiss.current?.focus())
        }}
      >
        안내 다시 보기
      </Button>
      {open && (
        <CloseButton
          ref={dismiss}
          className="size-11"
          onClick={() => {
            setOpen(false)
            requestAnimationFrame(() => trigger.current?.focus())
          }}
        />
      )}
    </div>
  )
}

export function PressExample() {
  const toastOptions = useToastOptions()
  const [pending, setPending] = useState(false)
  const [count, setCount] = useState(0)
  const rememberFocus = usePendingFocus(pending)
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => {
      setCount((v) => v + 1)
      setPending(false)
      toast.success("메시지를 보냈어요.", toastOptions())
    }, 900)
    return () => clearTimeout(timer)
  }, [pending, toastOptions])
  return (
    <div className="flex w-full max-w-64 items-center gap-2">
      <Button
        size="lg"
        className="flex-1"
        loading={pending}
        onClick={(event) => {
          // Captured touch can dispatch click on its original target after dragging out.
          const rect = event.currentTarget.getBoundingClientRect()
          if (
            event.detail &&
            (event.clientX < rect.left ||
              event.clientX > rect.right ||
              event.clientY < rect.top ||
              event.clientY > rect.bottom)
          )
            return
          rememberFocus(event.currentTarget)
          setPending(true)
        }}
      >
        <Send /> 보내기
        {count > 0 && <span className="tabular-nums">{count}건</span>}
      </Button>
      <Button
        aria-label="초기화"
        size="icon-lg"
        variant="outline"
        disabled={pending || count === 0}
        onClick={() => setCount(0)}
      >
        <RotateCcw />
      </Button>
    </div>
  )
}

function CopyAction({ text, icon = false }: { text: string; icon?: boolean }) {
  const [state, setState] = useState<"idle" | "done" | "error">("idle")
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const busy = useRef(false)
  useEffect(
    () => () => {
      clearTimeout(timer.current)
      busy.current = false
    },
    []
  )
  async function copy() {
    if (busy.current) return
    busy.current = true
    clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(text)
      if (busy.current) setState("done")
    } catch {
      if (busy.current) setState("error")
    } finally {
      if (busy.current) {
        busy.current = false
        timer.current = setTimeout(() => setState("idle"), 1500)
      }
    }
  }
  const Icon = state === "done" ? Check : state === "error" ? CircleX : Copy
  return (
    <Button
      aria-label={text + " 복사"}
      variant={icon ? "secondary" : "outline"}
      size={icon ? "icon-lg" : "default"}
      onClick={copy}
    >
      <Icon aria-hidden />
      {!icon && "복사"}
      <span role="status" className="sr-only">
        {state === "done"
          ? "복사했어요."
          : state === "error"
            ? "복사하지 못했어요."
            : ""}
      </span>
    </Button>
  )
}
export function CopyExample({ text }: { text?: string } = {}) {
  if (text !== undefined)
    return (
      <div className="flex max-w-64 items-center gap-3">
        <span className="min-w-0 truncate text-[15px]">{text}</span>
        <CopyAction text={text} />
      </div>
    )
  return (
    <div className="flex items-center gap-2">
      <CopyAction text="Text 1" icon />
      <CopyAction text="Text 2" />
    </div>
  )
}
