"use client"

import { useState, useSyncExternalStore } from "react"
import { Check, Code2, Copy, RotateCcw } from "lucide-react"

import { cn } from "@/lib/utils"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { ColorSwatchPicker } from "@/components/ui/color-picker"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DemoSelect } from "@/components/demo-select"
import { RelatedSamples } from "@/features/system/related-samples"

import { catalog, quickFields, settings, type Values } from "./catalog"
import { Demo } from "./demo"
import { primaryCode } from "./examples"
import { secondaryCode } from "./secondary-code"

// Keep edits across client navigations without putting a visitor's text in a URL or persistent storage.
const drafts = new Map<string, Values>()
const listeners = new Set<() => void>()
function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}
function useSettings(slug: string) {
  const draft = useSyncExternalStore(
    subscribe,
    () => drafts.get(slug),
    () => undefined
  )
  const values = settings(slug, draft)
  const [revision, resetDemo] = useState(0)
  function update(key?: string, value = "") {
    if (key) drafts.set(slug, { ...draft, [key]: value })
    else {
      drafts.delete(slug)
      resetDemo((n) => n + 1)
    }
    listeners.forEach((notify) => notify())
  }
  return { slug, draft, values, revision, update }
}

function Settings({
  state,
  compact = false,
}: {
  state: ReturnType<typeof useSettings>
  compact?: boolean
}) {
  const { slug, draft, values, update } = state
  const visible = compact ? quickFields(slug) : catalog[slug].fields
  const fields = visible.map((field) => {
    const label = compact
      ? (catalog[slug].quick?.[field.key] ?? field.label)
      : field.label
    const value = values[field.key]
    const choose = (next: string) => update(field.key, next)
    if (compact && field.options && visible.length === 1) {
      return (
        <ToggleGroup
          key={field.key}
          type="single"
          size="sm"
          spacing={1}
          aria-label={field.label}
          value={value}
          onValueChange={(next) => {
            if (next) choose(next)
          }}
          className="h-9 min-w-0 flex-1 rounded-xl bg-card p-1 shadow-xs ring-1 ring-foreground/5 dark:bg-zinc-800"
        >
          {field.options.map(([key, name]) => (
            <ToggleGroupItem
              key={key}
              value={key}
              className="h-7 min-w-0 flex-1 rounded-lg bg-transparent px-1 text-xs text-muted-foreground hover:bg-muted"
            >
              {name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )
    }
    if (field.options) {
      const choices = field.options
      return (
        <div
          key={field.key}
          className={cn(
            "flex min-w-28 flex-col gap-1.5",
            compact && "min-w-0 flex-1"
          )}
        >
          {!compact && (
            <span className="text-xs font-medium text-muted-foreground">
              {label}
            </span>
          )}
          {field.key === "color" ? (
            <ColorSwatchPicker
              label={label}
              size="sm"
              colors={choices.map(([key]) => key)}
              labels={Object.fromEntries(choices)}
              value={value}
              onValueChange={choose}
            />
          ) : (
            <DemoSelect
              label={field.label}
              prefix={compact ? label : undefined}
              choices={choices}
              value={value}
              onChange={choose}
              className="w-full gap-1 px-2 data-[size=sm]:h-9"
            />
          )}
        </div>
      )
    }
    return (
      <label
        key={field.key}
        className={cn(
          "flex min-w-0 gap-1.5 text-xs font-medium text-muted-foreground",
          compact
            ? "h-9 flex-[1.6] items-center rounded-xl bg-card px-2.5 shadow-xs ring-1 ring-foreground/5 focus-within:ring-2 focus-within:ring-[var(--ui-focus,var(--ring))]/30 dark:bg-zinc-800"
            : "flex-col"
        )}
      >
        <span className="shrink-0">{label}</span>
        <Input
          aria-label={field.label}
          value={draft?.[field.key] ?? field.initial}
          onChange={(e) => choose(e.target.value)}
          className={
            compact
              ? "h-full flex-1 truncate rounded-none border-none bg-transparent px-0 text-xs shadow-none focus:text-clip focus-visible:ring-0 md:text-xs"
              : "px-2"
          }
          type={field.range ? "number" : "text"}
          min={field.range?.[0]}
          max={field.range?.[1]}
          maxLength={field.maxLength}
          placeholder={field.initial}
          onBlur={() => choose(value)}
        />
      </label>
    )
  })
  const reset = (
    <button
      type="button"
      title="초기화"
      className={cn(
        "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground",
        compact && "size-9 shrink-0 rounded-xl hover:bg-background"
      )}
      onClick={() => update()}
    >
      <RotateCcw className="size-4" />
      <span className={compact ? "sr-only" : undefined}>초기화</span>
    </button>
  )
  return (
    <>
      {fields}
      {reset}
    </>
  )
}

const action =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium shadow-xs hover:bg-muted"
function CopyExample({ getCode }: { getCode: () => string }) {
  const { copy, state } = useCopyToClipboard()
  return (
    <button
      type="button"
      className={action}
      aria-live="polite"
      onClick={() => copy(getCode)}
    >
      {state === "done" ? (
        <Check className="size-4 text-green-600" />
      ) : (
        <Copy className="size-3.5" />
      )}
      {state === "done"
        ? "복사했어요"
        : state === "error"
          ? "복사 실패"
          : "코드 복사"}
    </button>
  )
}

export function CardPreview({
  slug,
  title,
  accent,
}: {
  slug: string
  title: string
  accent: string
}) {
  const state = useSettings(slug)
  const { revision, update } = state
  const values = { ...state.values, color: accent }
  return (
    <div className="showcase-frame overflow-hidden" data-configurable="true">
      <Demo slug={slug} values={values} update={update} key={revision} />
      <div
        role="group"
        aria-label={title + " 설정"}
        data-slot="demo-controls"
        className="flex items-center gap-1.5"
      >
        <Settings state={state} compact />
      </div>
    </div>
  )
}

export function DetailPlayground({ slug }: { slug: string }) {
  const state = useSettings(slug)
  const { values, revision, update } = state
  return (
    <div className="showcase-doc flex min-w-0 flex-col gap-4">
      <section aria-label="미리보기" className="showcase-doc-stage">
        <p className="showcase-doc-stage-label" aria-hidden="true">
          미리보기
        </p>
        <div className="showcase-detail overflow-hidden">
          <Demo slug={slug} values={values} update={update} key={revision} />
        </div>
        <div className="showcase-doc-controls" data-layout="playground">
          <span className="showcase-doc-controls-title" aria-hidden="true">
            예제 설정
          </span>
          <div
            className="showcase-doc-fields"
            role="group"
            aria-label="예제 설정"
          >
            <Settings state={state} />
          </div>
        </div>
      </section>
      <RelatedSamples slug={slug} />
      <ExamplePanel slug={slug} values={values} />
    </div>
  )
}

function ExamplePanel({ slug, values }: { slug: string; values: Values }) {
  const code = primaryCode(slug, values) ?? secondaryCode(slug, values)
  return (
    <div className="showcase-doc-panel">
      <div className="showcase-doc-panel-header">
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <Code2 className="size-4" />
          사용 예제
        </span>
        <CopyExample getCode={() => code} />
      </div>
      <pre tabIndex={0} data-example="" className="showcase-doc-snippet">
        {code}
      </pre>
    </div>
  )
}
