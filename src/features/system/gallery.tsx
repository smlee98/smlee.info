"use client"

import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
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
import { PreviewCollection, PreviewFrame } from "./preview"
import { observeHints, previewMode } from "./preview-motion"
import { RelatedSamples, sampleLink } from "./related-samples"
import { numberExamples } from "./samples"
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

function renderLink(id: string) {
  return sampleLink(
    id,
    (slug) => catalog.find((item) => item.slug === slug)?.title
  )
}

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
  const selection =
    item.slug === "switch" || item.slug === "tabs"
      ? { onEdit: (next: Values) => change({ ...values, ...next }) }
      : undefined
  return (
    <PreviewFrame
      slug={item.slug}
      detail={detail}
      eager={eager}
      configurable={Boolean(options[item.slug])}
    >
      <View
        {...values}
        {...selection}
        {...(item.slug === "scenario-motion" ||
        item.slug === "scenario-feedback"
          ? { renderLink }
          : {})}
        key={item.slug === "progress-bar" ? String(values.start) : item.slug}
      />
      {!detail && (
        <Settings
          slug={item.slug}
          values={values}
          change={change}
          detail={false}
        />
      )}
    </PreviewFrame>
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
    <section className="showcase-doc-panel">
      <div className="showcase-doc-panel-header">
        <h3>설치</h3>
        <button
          type="button"
          className="showcase-doc-action"
          aria-live="polite"
          onClick={() => copy(command)}
        >
          {state === "done"
            ? "복사했어요"
            : state === "error"
              ? "복사 실패"
              : "설치 명령 복사"}
        </button>
      </div>
      <code className="showcase-doc-snippet wrap-anywhere">{command}</code>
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
    <article className="showcase-doc">
      <button type="button" className="showcase-doc-back" onClick={back}>
        <ArrowLeft size={16} aria-hidden="true" />
        목록으로
      </button>
      <header className="showcase-doc-heading">
        <h2
          id="component-heading"
          tabIndex={-1}
          className="showcase-doc-title outline-none"
        >
          {item.title ?? item.name}
          {item.title && <span lang="en">{item.name}</span>}
        </h2>
      </header>
      <section
        aria-label="미리보기"
        className="showcase-doc-stage"
        data-shape={item.frame ?? "wide"}
        data-ui-demo={item.slug}
        data-detail="true"
      >
        <p className="showcase-doc-stage-label" aria-hidden="true">
          미리보기
        </p>
        <Example item={item} values={values} change={change} detail />
        {options[item.slug] && (
          <div className="showcase-doc-controls">
            <span className="showcase-doc-controls-title" aria-hidden="true">
              예제 설정
            </span>
            <Settings slug={item.slug} values={values} change={change} detail />
          </div>
        )}
      </section>
      <RelatedSamples slug={item.slug} />
      <div className="showcase-doc-resources">
        <p className="showcase-doc-reference">프로젝트에서 사용하기</p>
        <Install item={item} />
        <UsageGuide usage={usage} group={item.group} slug={item.slug} />
        <section className="showcase-doc-panel">
          <div className="showcase-doc-panel-header">
            <h3>사용 예제</h3>
            <button
              type="button"
              disabled={!code}
              className="showcase-doc-action"
              aria-live="polite"
              onClick={() => code && copy(code)}
            >
              {state === "done"
                ? "복사했어요"
                : state === "error"
                  ? "복사 실패"
                  : "코드 복사"}
            </button>
          </div>
          <pre tabIndex={0} className="showcase-doc-snippet">
            {code === null
              ? "예제를 불러오지 못했어요."
              : code || "불러오는 중…"}
          </pre>
        </section>
      </div>
    </article>
  )
}

export function SystemGallery({ entries }: { entries: Entry[] }) {
  const [{ q, group, component }, set] = useQueryStates({
    q: parseAsString.withDefault(""),
    group: parseAsString.withDefault(""),
    component: parseAsString.withDefault(""),
  })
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
  const [seen] = useState(() => new Set<string>())
  const connect = useCallback(
    (root: HTMLElement) => observeHints(root, seen, reduce),
    [seen, reduce]
  )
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
  useLayoutEffect(() => {
    if (active) {
      previousDetail.current = active.slug
      document
        .getElementById("component-heading")
        ?.focus({ preventScroll: true })
    } else if (
      previousDetail.current &&
      document.activeElement === document.body
    ) {
      // Suspense can hide the gallery while the URL updates, releasing focus.
      // Restore it on reveal too, without overriding focus on another control.
      const previous = previousDetail.current
      const owner =
        numberExamples.find((row) => row.slug === previous)?.owner ?? previous
      const card = document.querySelector<HTMLElement>(
        '[data-demo="' + owner + '"]'
      )
      if (!card) {
        flowSelect.current?.focus()
        return
      }
      card.scrollIntoView({ block: "center", behavior: "instant" })
      card
        .querySelector<HTMLElement>(".showcase-caption")
        ?.focus({ preventScroll: true })
    }
  }, [active])
  const sections = useMemo(
    () => showcaseSections(entries, group, q),
    [entries, group, q]
  )
  const count = sections.reduce(
    (total, section) => total + section.items.length,
    0
  )
  return (
    <div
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
            <PreviewCollection inventory={sections} connect={connect}>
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
                        data-preview-mode={previewMode(
                          item.slug,
                          item.playback
                        )}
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
            </PreviewCollection>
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
