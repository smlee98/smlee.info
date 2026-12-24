import { useId, type ReactNode } from "react"
import { Check, Copy } from "lucide-react"

import { cn } from "@/lib/utils"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Button } from "@/components/ui/button"

export function Code({ value }: { value: string }) {
  const id = useId()
  const { copy, state } = useCopyToClipboard()
  const label =
    state === "done" ? "복사했어요" : state === "error" ? "다시 시도" : "복사"
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/70 p-2 pl-3">
      <code
        id={id}
        className={cn(
          "text-[13px]/5 wrap-anywhere whitespace-pre-wrap",
          value.length > 25 && "max-[400px]:basis-full"
        )}
      >
        {value}
      </code>
      <Button
        type="button"
        size="sm"
        variant="outline"
        aria-describedby={id}
        className="ml-auto h-10 bg-background"
        onClick={() => copy(value)}
      >
        {state === "done" ? <Check aria-hidden /> : <Copy aria-hidden />}
        <span aria-live="polite">{label}</span>
      </Button>
    </div>
  )
}

export function Choice({
  title,
  labels,
  selected,
  onSelect,
}: {
  title: string
  labels: readonly string[]
  selected: number
  onSelect: (value: number) => void
}) {
  return (
    <div
      role="group"
      aria-label={title}
      className="flex flex-wrap items-center gap-1.5"
    >
      <span className="mr-auto text-sm font-medium">{title}</span>
      <div
        className={cn(
          "flex flex-wrap gap-1",
          labels.length === 6 &&
            "max-[390px]:grid max-[390px]:w-full max-[390px]:grid-cols-3",
          labels.length === 7 &&
            "max-[390px]:grid max-[390px]:w-full max-[390px]:grid-cols-4"
        )}
      >
        {labels.map((label, i) => (
          <button
            type="button"
            key={label}
            aria-pressed={selected === i}
            onClick={() => onSelect(i)}
            className="min-h-10 rounded-xl px-2.5 text-sm font-medium tracking-tight text-foreground/75 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-foreground aria-pressed:text-background"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Specimen({
  title,
  note,
  sample,
  children,
  code,
}: {
  title: string
  note: string
  sample: ReactNode
  children: ReactNode
  code: string
}) {
  return (
    <div className="grid items-stretch gap-6 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-8">
      <div
        className="grid min-h-56 min-w-0 place-items-center rounded-[var(--show-radius)] bg-(--show-stage) px-4 py-7 sm:min-h-80 sm:p-8"
        data-specimen
      >
        {sample}
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-5">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-1.5 text-sm leading-6 text-foreground/75">{note}</p>
        </div>
        <div className="grid gap-2">{children}</div>
        <Code key={code} value={code} />
      </div>
    </div>
  )
}
