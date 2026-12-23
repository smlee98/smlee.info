"use client"

import {
  memo,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react"
import { getRegistryItemUrl } from "@/utils/registry"
import { ArrowLeft, Search } from "lucide-react"
import { parseAsString, useQueryStates } from "nuqs"

import { cn } from "@/lib/utils"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { useIsClient } from "@/hooks/use-is-client"
import { ColorSwatchPicker } from "@/components/ui/color-picker"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { Entry } from "@/features/playground/catalog"
import { ReducePreviewMotion } from "@/features/playground/demo"
import { PlaygroundCard } from "@/features/playground/gallery"

import catalog from "./catalog.json"
import { examples } from "./examples"
import { groups, showcaseSections } from "./groups"
import { exampleSource, options, type Values } from "./options"
import { flows, scenarios } from "./scenarios"
import { Settings } from "./settings"
import { UsageGuide, type Usage } from "./usage"

const palette: Record<string, string> = {
  "#0084ff": "파랑",
  "#7045d9": "보라",
  "#bd3166": "라즈베리",
  "#007960": "청록",
  "#414757": "차콜",
}
const swatches = Object.keys(palette)
const filterStyle =
  "w-full min-w-0 gap-1.5 border-transparent bg-muted/70 shadow-none data-[size=default]:h-10 data-placeholder:text-foreground sm:w-34"
type Item = Pick<
  (typeof catalog)[number],
  "name" | "slug" | "group" | "keywords"
> & { title?: string; frame?: string }

type PreviewProps = {
  item: Item
  detail?: boolean
  eager?: boolean
  values: Values
  change: (v: Values) => void
}
function Example({
  item,
  detail = false,
  eager = false,
  values,
  change,
}: PreviewProps) {
  const View = examples[item.slug] ?? scenarios[item.slug]?.view
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const hydrated = useIsClient()
  const visible = hydrated && (detail || eager || near)
  useEffect(() => {
    if (detail || eager || near || !ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true)
      },
      { rootMargin: "680px 0px" }
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [detail, eager, near])
  return (
    <div
      ref={ref}
      data-ui-demo={item.slug}
      data-detail={detail}
      data-configurable={Boolean(options[item.slug])}
      className={detail ? "showcase-detail" : "showcase-frame"}
    >
      <Suspense
        fallback={
          <span role="status" className="text-sm text-muted-foreground">
            불러오는 중…
          </span>
        }
      >
        {visible ? (
          <View
            {...values}
            key={
              item.slug === "progress-bar" ? String(values.start) : item.slug
            }
          />
        ) : (
          <span
            data-preview-loading=""
            className="size-3 rounded-full bg-foreground/10"
          />
        )}
        {visible && (
          <Settings
            slug={item.slug}
            values={values}
            change={change}
            detail={detail}
          />
        )}
      </Suspense>
    </div>
  )
}

type Edits = Record<string, Values>
const ListPreview = memo(function ListPreview({
  item,
  values,
  eager,
  update,
}: {
  item: Item
  eager: boolean
  values?: Values
  update: Dispatch<SetStateAction<Edits>>
}) {
  return (
    <Example
      item={item}
      eager={eager}
      values={values ?? {}}
      change={(next) =>
        update((previous) => ({ ...previous, [item.slug]: next }))
      }
    />
  )
})

function Install({ item }: { item: Item }) {
  const { copy, state } = useCopyToClipboard()
  const command =
    "npx shadcn@latest add " + getRegistryItemUrl("demo-" + item.slug)
  return (
    <section className="flex flex-wrap items-center gap-3 rounded-2xl bg-muted/60 px-4 py-3 text-sm">
      <code className="min-w-0 flex-1 text-xs leading-5 wrap-anywhere">
        {command}
      </code>
      <button
        type="button"
        className="font-medium"
        onClick={() => copy(command)}
      >
        {state === "done"
          ? "복사했어요"
          : state === "error"
            ? "복사 실패"
            : "설치 명령 복사"}
      </button>
    </section>
  )
}
function Detail({
  item,
  back,
  values,
  change,
}: PreviewProps & { back: () => void }) {
  const [raw, setCode] = useState<string | null>("")
  const [usage, setUsage] = useState<Usage[]>([])
  const code = raw && exampleSource(raw, item.slug, values)
  const { copy, state } = useCopyToClipboard()
  useEffect(() => {
    const controller = new AbortController()
    fetch("/r/demo-" + item.slug + ".json", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error("예제 없음")
        return r.json() as Promise<{
          files: { content: string }[]
          meta?: { usage: Usage[] }
        }>
      })
      .then((data) => {
        setCode(data.files[0].content)
        setUsage(data.meta?.usage ?? [])
      })
      .catch(() => {
        if (!controller.signal.aborted) setCode(null)
      })
    return () => controller.abort()
  }, [item.slug])
  return (
    <article className="space-y-5">
      <button
        type="button"
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        onClick={back}
      >
        <ArrowLeft size={16} />
        목록으로
      </button>
      <div className="flex items-center justify-between">
        <h2
          id="component-heading"
          tabIndex={-1}
          className="text-2xl font-semibold outline-none"
        >
          {item.title ?? item.name}
          {item.title && (
            <span className="ms-3 text-base font-normal text-muted-foreground">
              {item.name}
            </span>
          )}
        </h2>
      </div>
      <Example item={item} values={values} change={change} detail />
      <Install item={item} />
      <UsageGuide usage={usage} group={item.group} slug={item.slug} />
      <section className="overflow-hidden rounded-2xl border">
        <div className="flex items-center justify-between border-b px-4 py-3 text-sm font-medium">
          사용 예제
          <button disabled={!code} onClick={() => code && copy(code)}>
            {state === "done"
              ? "복사했어요"
              : state === "error"
                ? "복사 실패"
                : "코드 복사"}
          </button>
        </div>
        <pre
          tabIndex={0}
          className="max-h-[32rem] overflow-auto bg-surface p-4 text-[13px]/6"
        >
          {code === null ? "예제를 불러오지 못했어요." : code || "불러오는 중…"}
        </pre>
      </section>
    </article>
  )
}

export function SystemGallery({ entries }: { entries: Entry[] }) {
  const [{ q, group, component }, set] = useQueryStates({
    q: parseAsString.withDefault(""),
    group: parseAsString.withDefault(""),
    component: parseAsString.withDefault(""),
  })
  const gallery = useRef<HTMLDivElement>(null)
  const [edits, update] = useState<Edits>({})
  function previewProps(slug: string) {
    return {
      values: edits[slug] ?? {},
      change: (next: Values) =>
        update((previous) => ({ ...previous, [slug]: next })),
    }
  }
  const [accent, setAccent] = useState(swatches[0])
  // Portals are siblings of the gallery. Only the gallery theme consumes this property.
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty("--studio-accent", accent)
    return () => {
      root.style.removeProperty("--studio-accent")
    }
  }, [accent])
  const [reduce, setReduce] = useState(false)
  const scenario = Object.hasOwn(scenarios, component)
    ? scenarios[component]
    : undefined
  const active = useMemo(
    () =>
      scenario
        ? { name: scenario.name, slug: component, group: "", keywords: "" }
        : catalog.find((item) => item.slug === component),
    [component, scenario]
  )
  const flowSelect = useRef<HTMLButtonElement>(null)
  const previousDetail = useRef<string | undefined>(undefined)
  useEffect(() => {
    const previous = previousDetail.current
    previousDetail.current = active?.slug
    if (active) {
      document
        .getElementById("component-heading")
        ?.focus({ preventScroll: true })
    } else if (previous) {
      const card = document.querySelector<HTMLElement>(
        '[data-demo="' + previous + '"]'
      )
      if (!card) {
        flowSelect.current?.focus()
        return
      }
      card.scrollIntoView({ block: "center", behavior: "instant" })
      card
        ?.querySelector<HTMLButtonElement>("[data-show-code]")
        ?.focus({ preventScroll: true })
    }
  }, [active])
  const sections = useMemo(
    () => showcaseSections(entries, group, q),
    [entries, group, q]
  )
  useEffect(() => {
    const root = gallery.current
    if (!root || active) return
    const observer = new IntersectionObserver((batch) => {
      for (const { target, isIntersecting } of batch) {
        target.toggleAttribute("data-offscreen", !isIntersecting)
      }
    })
    root
      .querySelectorAll("[data-demo]")
      .forEach((node) => observer.observe(node))
    function syncVisibility() {
      root?.toggleAttribute("data-paused", document.hidden)
    }
    syncVisibility()
    document.addEventListener("visibilitychange", syncVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", syncVisibility)
    }
  }, [active, sections])
  const count = sections.reduce(
    (total, section) => total + section.items.length,
    0
  )
  return (
    <div
      ref={gallery}
      data-ui-theme="studio"
      data-gallery-ready={useIsClient()}
      data-studio-blue={accent === swatches[0]}
      data-ui-motion={reduce ? "reduce" : "auto"}
    >
      <div
        className={cn(
          "mb-5 flex flex-wrap items-center gap-2.5 sm:gap-3",
          !active &&
            "top-(--header-height) z-30 -mt-2 bg-background/95 py-2 backdrop-blur-md sm:sticky"
        )}
      >
        {!active && (
          <>
            <label className="flex h-10 min-w-0 flex-1 basis-full items-center gap-2 rounded-full border border-foreground/10 bg-background px-3.5 text-muted-foreground focus-within:ring-2 focus-within:ring-ring sm:max-w-76 sm:basis-48">
              <Search className="size-4 shrink-0" />
              <Input
                type="search"
                aria-label="컴포넌트 검색"
                placeholder="컴포넌트 검색"
                className="flex-1 border-none bg-transparent px-0 shadow-none focus-visible:ring-0"
                value={q}
                onChange={(e) => set({ q: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && !e.nativeEvent.isComposing)
                    set({ q: null })
                }}
              />
            </label>
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:gap-3">
              <Select
                value={group || "all"}
                onValueChange={(value) =>
                  set(
                    { group: value === "all" ? null : value },
                    { scroll: true }
                  )
                }
              >
                <SelectTrigger
                  aria-label="컴포넌트 분류"
                  className={filterStyle}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  align="start"
                  className="max-h-[min(22rem,var(--radix-select-content-available-height))] min-w-44"
                >
                  <SelectItem value="all">모든 분류</SelectItem>
                  {groups.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value=""
                onValueChange={(slug) =>
                  set({ component: slug }, { history: "push", scroll: true })
                }
              >
                <SelectTrigger
                  ref={flowSelect}
                  aria-label="화면 예제"
                  className={filterStyle}
                >
                  <SelectValue placeholder="화면 예제" />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  align="start"
                  className="min-w-48"
                >
                  {flows.map(([slug, title]) => (
                    <SelectItem key={slug} value={slug}>
                      {title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )}
        <div className="flex w-full items-center justify-between gap-2 text-xs text-muted-foreground min-[980px]:ml-auto min-[980px]:w-auto sm:justify-start sm:gap-5">
          <ColorSwatchPicker
            label="강조 색상"
            size="sm"
            colors={swatches}
            labels={palette}
            value={accent}
            onValueChange={setAccent}
          />
          <label className="flex items-center gap-1.5">
            <Switch size="sm" checked={reduce} onCheckedChange={setReduce} />
            동작 줄이기
          </label>
        </div>
      </div>
      {active ? (
        <Detail
          {...previewProps(active.slug)}
          key={active.slug}
          item={active}
          back={() => set({ component: null })}
        />
      ) : (
        <>
          <span className="sr-only" role="status">
            검색 결과 {count}개
          </span>
          <ReducePreviewMotion.Provider value={reduce}>
            <div className="showcase-collection">
              {sections.map(({ group, items }) => (
                <section
                  data-component-group={group}
                  aria-label={group}
                  key={group}
                >
                  <h2
                    className={
                      group === "주요 컴포넌트" ? "sr-only" : "showcase-heading"
                    }
                  >
                    {group}
                  </h2>
                  <ul className="showcase-grid">
                    {items.map((item) => (
                      <li
                        className="group/card flex min-w-0 flex-col"
                        data-frame={item.frame}
                        data-behavior={item.behavior}
                        data-playback={item.playback}
                        key={item.slug}
                        data-demo={item.slug}
                      >
                        {item.kind === "playground" ? (
                          <PlaygroundCard
                            accent={accent}
                            slug={item.slug}
                            title={item.name}
                            caption={item.title}
                          />
                        ) : (
                          <>
                            <ListPreview
                              item={item}
                              eager={group === "주요 컴포넌트"}
                              values={edits[item.slug]}
                              update={update}
                            />
                            <button
                              type="button"
                              data-show-code=""
                              aria-label={item.name}
                              aria-describedby={`caption-${item.slug}`}
                              className="showcase-caption"
                              onClick={() =>
                                set(
                                  { component: item.slug },
                                  { history: "push", scroll: true }
                                )
                              }
                            >
                              <span id={`caption-${item.slug}`}>
                                {item.title}
                              </span>
                              <span lang="en">{item.name}</span>
                            </button>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </ReducePreviewMotion.Provider>
          {!count && (
            <div className="grid justify-items-center gap-3 py-20 text-sm">
              <p>조건에 맞는 컴포넌트가 없어요.</p>
              <button
                type="button"
                className="font-medium text-blue-600 dark:text-blue-400"
                onClick={() => set({ q: null, group: null })}
              >
                전체 보기
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
