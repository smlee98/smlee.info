"use client"

import {
  lazy,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react"
import Link from "next/link"
import { useParams, useSelectedLayoutSegment } from "next/navigation"
import { getRegistryItemUrl } from "@/utils/registry"
import { ArrowLeft, RotateCcw, Search, X } from "lucide-react"

import { palette } from "@/config/studio"
import { cn } from "@/lib/utils"
import { useIsClient } from "@/hooks/use-is-client"
import { Button } from "@/components/ui/button"
import { ColorSwatchPicker } from "@/components/ui/color-picker"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/sml/switch"
import type { Entry } from "@/features/playground/catalog"
import { encodeDraft } from "@/features/playground/catalog"
import { DetailPlayground, useSettings } from "@/features/playground/controls"
import { ReducePreviewMotion } from "@/features/playground/demo"
import { PlaygroundCard } from "@/features/playground/gallery"

import { BlockLinks, BlockStage } from "./block-preview"
import catalog from "./catalog.json"
import { CategoryTabs } from "./category-tabs"
import { DetailNeighbors, ShareDetail } from "./detail-navigation"
import { ExamplePanel, InstallPanel, type SourceFile } from "./example-panel"
import { examples } from "./examples"
import SaveExample from "./examples/button"
import SwitchExample from "./examples/switch"
import {
  extra,
  groupComponents,
  groupKey,
  groups,
  normalize,
  resolveGroup,
  showcaseSections,
} from "./groups"
import { Library, SaveDetail } from "./library"
import {
  decodeSettings,
  encodeSettings,
  exampleSource,
  options,
  settingFields,
  type Values,
} from "./options"
import { PatternGrid } from "./pattern-grid"
import { PreviewCollection, PreviewFrame } from "./preview"
import { observeHints, previewMode } from "./preview-motion"
import { RelatedBlocks } from "./related-blocks"
import { RelatedSamples, sampleLink } from "./related-samples"
import { scenarios } from "./scenarios"
import { searchItems } from "./search"
import { SearchLabel } from "./search-label"
import { Settings } from "./settings"
import {
  archivedBlocks,
  blockGroups,
  exhibits,
  patterns,
  type Block,
  type Exhibit,
} from "./showcase"
import { UsageGuide, type PublicApi, type Usage } from "./usage"
import { useGalleryNavigation, useGalleryQuery } from "./use-gallery-navigation"

function StandaloneExample({ slug }: { slug: string }) {
  const View = examples[slug] ?? scenarios[slug].view
  return <View />
}

const TemplateStudio = lazy(() => import("./studio"))
const swatches = Object.keys(palette)
type Item = Pick<
  (typeof catalog)[number],
  "name" | "slug" | "group" | "keywords"
> & { title?: string; frame?: string; block?: Block; kind?: string }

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
  // Reuse the primitives already loaded by the toolbar. Only the save button
  // can render before hydration: Radix form controls add browser-sized inputs.
  const hydrated = useIsClient()
  const initial =
    item.slug === "button"
      ? SaveExample
      : item.slug === "switch"
        ? SwitchExample
        : undefined
  const View = initial ?? examples[item.slug] ?? scenarios[item.slug]?.view
  const selection = [
    "switch",
    "tabs",
    "radio-group",
    "toggle-button",
    "progress-bar",
  ].includes(item.slug)
    ? { onEdit: (next: Values) => change({ ...values, ...next }) }
    : undefined
  return (
    <PreviewFrame
      slug={item.slug}
      detail={detail}
      initial={item.slug === "button" && !detail}
      eager={eager}
      configurable={settingFields(item.slug, false).length > 0}
    >
      <View
        {...values}
        {...selection}
        {...(item.slug === "scenario-motion" ||
        item.slug === "scenario-feedback"
          ? { renderLink }
          : {})}
        key={item.slug}
      />
      {!detail && hydrated && (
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

function Resources({ item, values }: Pick<PreviewProps, "item" | "values">) {
  const [installNote, setInstallNote] = useState<string>()
  const [raw, setCode] = useState<string | null>("")
  const [files, setFiles] = useState<SourceFile[]>([])
  const [usage, setUsage] = useState<Usage[]>([])
  const [api, setApi] = useState<PublicApi[]>([])
  const implementation = usage.find((entry) =>
    entry.path.endsWith("/" + item.slug)
  )
  const code = raw && exampleSource(raw, item.slug, values)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    fetch("/r/demo-" + item.slug + ".json", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error("예제 없음")
        return r.json() as Promise<{
          files: SourceFile[]
          docs?: string
          meta?: { usage: Usage[]; api?: PublicApi[] }
        }>
      })
      .then((data) => {
        const content = data.files[0]?.content
        if (!content) throw new Error("빈 예제")
        setInstallNote(data.docs)
        setCode(content)
        setFiles(data.files.slice(1))
        setUsage(data.meta?.usage ?? [])
        setApi(data.meta?.api ?? [])
      })
      .catch(() => {
        if (!controller.signal.aborted) setCode(null)
      })
    return () => controller.abort()
  }, [item.slug, attempt])

  return (
    <div className="showcase-doc-resources">
      <h3 className="showcase-doc-reference">프로젝트에서 사용하기</h3>
      <InstallPanel
        note={installNote}
        command={
          "npx shadcn@latest add " + getRegistryItemUrl("demo-" + item.slug)
        }
      />
      {item.block && <BlockLinks usage={usage} />}
      <UsageGuide
        api={api}
        usage={usage}
        group={item.group}
        slug={item.slug}
        note={item.block?.note}
      />
      <ExamplePanel
        files={files}
        registry={
          implementation?.path.startsWith("@/components/sml/")
            ? "sml-" + item.slug
            : implementation && item.slug
        }
        code={code}
        retry={() => {
          setCode("")
          retry((n) => n + 1)
        }}
      />
    </div>
  )
}
function Detail({
  accent,
  reduce,
  shared,
  appearance,
  related,
  neighbors,
  item,
  back,
  values,
  change,
}: PreviewProps & {
  shared: string
  accent: string
  reduce: boolean
  back: () => void
  appearance: ReactNode
  related?: string[]
  neighbors: ReactNode
}) {
  const [revision, reset] = useState(0)
  const legacy = item.kind === "playground"
  const state = useSettings(legacy ? item.slug : "", shared)
  const query = new URLSearchParams()
  const settings = legacy
    ? encodeDraft(item.slug, state.values)
    : encodeSettings(item.slug, values)
  if (settings) query.set("settings", settings)
  if (accent !== swatches[0]) query.set("accent", accent.slice(1))
  if (reduce) query.set("motion", "reduce")

  return (
    <article className="showcase-doc">
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex items-center gap-1">
          <button type="button" className="showcase-doc-back" onClick={back}>
            <ArrowLeft size={16} aria-hidden="true" />
            목록으로
          </button>
          {(item.block || item.title) && <SaveDetail slug={item.slug} />}
        </div>
        {appearance}
      </div>
      <header className="showcase-doc-heading flex items-center justify-between gap-2">
        <h1
          data-slot={legacy ? "doc-title" : undefined}
          id="component-heading"
          tabIndex={-1}
          className="showcase-doc-title min-w-0 wrap-anywhere break-keep outline-none"
        >
          {item.title ?? item.name}
          {item.title && <span lang="en">{item.name}</span>}
        </h1>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          {(item.block || item.title) && (
            <ShareDetail
              key={query.toString()}
              query={query.size ? "?" + query.toString() : ""}
              slug={item.slug}
              block={!!item.block}
            />
          )}
          <button
            type="button"
            className="showcase-reset"
            title="예제 초기화"
            onClick={() => {
              if (legacy) state.update()
              change({})
              reset((v) => v + 1)
            }}
          >
            <RotateCcw aria-hidden size={16} />
            <span className="max-sm:sr-only">예제 초기화</span>
          </button>
          <span aria-live="polite" className="sr-only">
            {revision > 0 && <span key={revision}>예제를 초기화했어요.</span>}
          </span>
        </div>
      </header>
      {legacy ? (
        <DetailPlayground state={state} accent={accent} />
      ) : (
        <>
          {item.block ? (
            <BlockStage
              accent={accent}
              reduce={reduce}
              item={item.block}
              revision={revision}
            />
          ) : (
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
              <Example
                key={revision}
                item={item}
                values={values}
                change={change}
                detail
              />
              {options[item.slug] && (
                <div className="showcase-doc-controls">
                  <span
                    className="showcase-doc-controls-title"
                    aria-hidden="true"
                  >
                    예제 설정
                  </span>
                  <Settings
                    slug={item.slug}
                    values={values}
                    change={change}
                    detail
                  />
                </div>
              )}
            </section>
          )}
          <RelatedSamples slug={item.slug} />
          <Resources item={item} values={values} />
        </>
      )}
      <RelatedBlocks slugs={related} />
      {neighbors}
    </article>
  )
}

function ComponentGrid({
  query,
  sections,
  accent,
  edits,
  update,
  connect,
  navigation,
  filtered,
}: {
  query: string
  sections: ReturnType<typeof showcaseSections>
  accent: string
  edits: Edits
  update: Dispatch<SetStateAction<Edits>>
  connect: (root: HTMLElement) => ReturnType<typeof observeHints>
  navigation: Pick<ReturnType<typeof useGalleryNavigation>, "href" | "open">
  filtered: boolean
}) {
  return (
    <PreviewCollection inventory={sections} connect={connect}>
      {sections.map(({ group, items }, sectionIndex) => (
        <section data-component-group={group} aria-label={group} key={group}>
          <h2
            className={
              filtered || group === "주요 컴포넌트"
                ? "sr-only"
                : "showcase-heading"
            }
          >
            {group}
          </h2>
          <ul className="showcase-grid">
            {items.map((item, index) => (
              <li
                className="group/card row-span-2 grid min-w-0 grid-cols-1 grid-rows-subgrid gap-y-0"
                data-frame={item.frame}
                data-behavior={item.behavior}
                data-playback={item.playback}
                data-preview-mode={previewMode(item.slug, item.playback)}
                key={item.slug}
                data-demo={item.slug}
              >
                {item.kind === "playground" ? (
                  <PlaygroundCard
                    accent={accent}
                    slug={item.slug}
                    title={item.name}
                  />
                ) : (
                  <ListPreview
                    item={item}
                    eager={sectionIndex === 0 && index < (filtered ? 3 : 6)}
                    values={edits[item.slug]}
                    update={update}
                  />
                )}
                <Link
                  href={navigation.href(item.slug)}
                  prefetch={false}
                  scroll={false}
                  data-show-code={item.kind === "system" ? "" : undefined}
                  aria-description="컴포넌트 상세 보기"
                  className="showcase-caption"
                  onNavigate={(event) => navigation.open(event, item.slug)}
                >
                  <span>
                    <SearchLabel text={item.title} query={query} />
                  </span>
                  <span lang="en">
                    <SearchLabel text={item.name} query={query} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </PreviewCollection>
  )
}

const publicTabs = exhibits.filter((entry) => entry.ready)

function ExhibitTabs({
  tab,
  totals,
  switchTab,
  tools,
  children,
}: {
  tab: Exhibit
  switchTab: (next: string) => void
  totals: Record<Exhibit, number>
  tools: ReactNode
  children: ReactNode
}) {
  return (
    <Tabs
      value={tab}
      activationMode="manual"
      onValueChange={switchTab}
      className="showcase-browser min-w-0 gap-0"
    >
      <div className="showcase-toolbar contents min-w-0 items-center justify-between gap-x-6 md:flex md:border-b md:border-border/65">
        <TabsList
          data-showcase-nav=""
          variant="line"
          aria-label="전시 유형"
          className="w-full shrink-0 gap-1 border-b border-border/65 md:w-fit md:gap-5 md:border-0"
        >
          {publicTabs.map((entry) => (
            <TabsTrigger
              key={entry.id}
              value={entry.id}
              aria-description={totals[entry.id] + "개"}
              className="h-(--gallery-tab-height)! flex-1 gap-1.5 px-0! pb-2! text-base font-semibold tracking-tight data-[state=inactive]:text-muted-foreground! data-[state=inactive]:hover:text-foreground! md:flex-none md:px-1! md:text-xl"
            >
              {entry.title}
              <span
                aria-hidden="true"
                className="text-xs font-medium tracking-normal text-muted-foreground tabular-nums md:text-sm"
              >
                {totals[entry.id]}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        {tools}
      </div>
      {publicTabs.map(({ id }) => (
        <TabsContent key={id} value={id} tabIndex={-1}>
          {id === tab && children}
        </TabsContent>
      ))}
      {!publicTabs.some((entry) => entry.id === tab) && children}
    </Tabs>
  )
}

function resolveDetail(tab: Exhibit, component: string): Item | undefined {
  if (!component) return
  if (tab === "blocks") {
    const block = patterns.blocks.find((row) => row.slug === component)
    if (block) return { ...block, frame: "wide", block }
    if (!archivedBlocks.has(component)) return
  }
  const pattern =
    tab === "templates"
      ? patterns.templates.find((item) => item.slug === component)
      : undefined
  if (tab === "templates" && !pattern) return
  if (Object.hasOwn(scenarios, component))
    return {
      name: scenarios[component].name,
      slug: component,
      group: "",
      keywords: "",
    }
  const item = catalog.find((item) => item.slug === component)
  if (item && pattern) return { ...item, title: pattern.title, frame: "wide" }
  return item
}

export function SystemGallery({
  entries,
  relatedBlocks,
}: {
  entries: Entry[]
  relatedBlocks: Record<string, string[]>
}) {
  const ready = useIsClient()
  const segment = useSelectedLayoutSegment()
  const { slug } = useParams<{ slug?: string }>()
  const exhibit = exhibits.find((entry) => entry.id === segment) ?? exhibits[0]
  const tab = exhibit.id
  const [
    {
      q,
      group: requestedGroup,
      component,
      settings: shared,
      accent: color,
      motion,
    },
    set,
  ] = useGalleryQuery()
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

  // Legacy ?component= links keep working alongside the public detail paths.
  const documentEntry =
    tab === "components" && slug
      ? entries.find((entry) => entry.slug === slug)
      : undefined
  const current = documentEntry
    ? extra(documentEntry)
    : resolveDetail(
        tab,
        slug ? (tab === "blocks" ? "block-" + slug : slug) : component
      )
  const template =
    tab === "templates"
      ? patterns.templates.find((t) => t.slug === current?.slug)
      : undefined
  const incoming =
    current && (shared || color || motion)
      ? [template ? "templates" : current.slug, shared, color, motion].join(":")
      : ""
  const [applied, apply] = useState("")
  if (applied !== incoming) {
    apply(incoming)
    if (current && incoming) {
      setAccent(swatches.find((c) => c.slice(1) === color) ?? swatches[0])
      setReduce(motion === "reduce")
      if (!documentEntry && !template)
        update({
          ...edits,
          [current.slug]: decodeSettings(current.slug, shared),
        })
    }
  }
  const isComponentList = tab === "components"
  const categories: readonly string[] = isComponentList
    ? groups
    : tab === "blocks"
      ? blockGroups
      : []
  const group = resolveGroup(categories, requestedGroup)
  const inventory = useMemo(() => groupComponents(entries, "", ""), [entries])
  const query = normalize(q)
  const found = useMemo(
    () =>
      !isComponentList
        ? []
        : query
          ? groupComponents(entries, "", query)
          : inventory,
    [entries, inventory, isComponentList, query]
  )
  const sections = useMemo(
    () => (isComponentList ? showcaseSections(found, group, query) : []),
    [found, group, query, isComponentList]
  )
  const patternItems = tab === "components" ? null : patterns[tab]
  const results = useMemo(
    () =>
      !patternItems
        ? []
        : searchItems<
            | (typeof patterns.blocks)[number]
            | (typeof patterns.templates)[number]
          >(patternItems, query, (item) =>
            "group" in item
              ? [item.description, item.group, item.keywords]
              : [item.description]
          ),
    [patternItems, query]
  )
  const matches = useMemo(
    () =>
      group
        ? results.filter((item) => "group" in item && item.group === group)
        : results,
    [results, group]
  )
  const order = useMemo(() => {
    if (isComponentList) return sections.flatMap((section) => section.items)
    return blockGroups.flatMap((name) =>
      matches.filter((item) => "group" in item && item.group === name)
    )
  }, [isComponentList, sections, matches])
  // Count the search results before selecting a category or curating the opening row.
  const counts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const section of found) counts.set(section.group, section.items.length)
    for (const item of results) {
      if ("group" in item)
        counts.set(item.group, (counts.get(item.group) ?? 0) + 1)
    }
    counts.set(
      "all",
      found.reduce((sum, section) => sum + section.items.length, 0) +
        results.length
    )
    return counts
  }, [found, results])
  const count = counts.get(group || "all") ?? 0
  const appearance = (
    <div
      className={cn(
        "flex items-center justify-between gap-2 text-xs text-muted-foreground lg:gap-5",
        current ? "max-[440px]:w-full" : "w-full shrink-0 sm:w-auto"
      )}
    >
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
  )
  const navigation = useGalleryNavigation(
    tab,
    current?.slug,
    q,
    groupKey(group),
    set
  )
  const { gallery, filter } = navigation
  useEffect(() => {
    const key = groupKey(group)
    if (key && key !== requestedGroup) filter({ group: key })
  }, [filter, group, requestedGroup])

  function search(value: string) {
    // Start at the first result without moving an already pinned search field.
    const root = gallery.current
    if (
      root &&
      root.getBoundingClientRect().top <
        parseFloat(getComputedStyle(root).scrollMarginTop)
    ) {
      root.scrollIntoView({ block: "start", behavior: "instant" })
    }
    filter({ q: value || null })
  }
  const onList = !current
  function clearFilters(filters: { q?: null; group?: null }) {
    filter(filters)
    gallery.current
      ?.querySelector<HTMLInputElement>("[data-gallery-search]")
      ?.focus()
  }
  useEffect(() => {
    if (!onList) return
    const shortcut = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.defaultPrevented ||
        !(event.target instanceof HTMLElement)
      )
        return
      const root = gallery.current
      if (!root) return
      const field = root.querySelector<HTMLInputElement>(
        "[data-gallery-search]"
      )
      if (!field) return
      if (
        query &&
        (event.target === field || event.target.matches(".showcase-caption")) &&
        ["ArrowDown", "ArrowUp", "Escape", "Enter"].includes(event.key) &&
        !event.shiftKey &&
        root.contains(event.target)
      ) {
        const links = Array.from(
          root.querySelectorAll<HTMLAnchorElement>("a.showcase-caption")
        )
        const inField = event.target === field
        if (
          !links.length ||
          (inField && event.key === "Escape") ||
          (!inField && event.key === "Enter")
        )
          return
        event.preventDefault()
        if (event.key === "Enter") {
          links[0].click()
          return
        }
        const step = event.key === "ArrowDown" ? 1 : -1
        const index = inField
          ? step > 0
            ? 0
            : links.length - 1
          : links.indexOf(event.target as HTMLAnchorElement) + step
        const link = event.key === "Escape" ? undefined : links[index]
        if (!link) {
          root.scrollIntoView({ block: "start", behavior: "instant" })
          field.focus({ preventScroll: true })
        } else {
          link.focus({ preventScroll: true })
          link.scrollIntoView({ block: "nearest", behavior: "instant" })
        }
        return
      }
      if (
        event.key !== "/" ||
        event.target.closest(
          "input,textarea,select,[contenteditable],[role=textbox],[role=dialog],[role=combobox],[data-ui-demo]"
        ) ||
        document.querySelector("[aria-modal=true]")
      )
        return
      event.preventDefault()
      event.stopPropagation()
      field.focus({ preventScroll: true })
      field.select()
      if (
        field.getBoundingClientRect().top <
        (gallery.current
          ?.querySelector("[data-showcase-nav]")
          ?.getBoundingClientRect().top ?? 0)
      )
        gallery.current?.scrollIntoView({ block: "start", behavior: "instant" })
    }
    window.addEventListener("keydown", shortcut, true)
    return () => window.removeEventListener("keydown", shortcut, true)
  }, [gallery, onList, query])
  const searchLabel = exhibit.title + " 검색"
  const tools = !current && (
    <div className="flex w-full min-w-0 flex-wrap items-center justify-end gap-1.5 pt-3 md:w-auto md:flex-1 md:flex-nowrap md:pt-0 md:pb-2 lg:gap-4">
      <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-foreground/10 bg-background px-3.5 text-muted-foreground focus-within:ring-2 focus-within:ring-ring max-[380px]:gap-1.5 max-[380px]:px-2.5 sm:basis-0 md:max-w-64">
        <Search aria-hidden className="size-4 shrink-0" />
        <Input
          type="search"
          data-gallery-search=""
          aria-description={
            query
              ? "위아래 방향키로 결과를 고르고 Enter로 상세를 열어요."
              : undefined
          }
          aria-keyshortcuts="/"
          title={searchLabel + " (/)"}
          aria-label={searchLabel}
          placeholder="검색"
          className="flex-1 border-none bg-transparent px-0 shadow-none placeholder:text-sm focus-visible:ring-0"
          value={q}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Escape" &&
              !e.nativeEvent.isComposing &&
              e.keyCode !== 229
            )
              search("")
          }}
        />
        {!q && (
          <kbd
            aria-hidden
            className="hidden rounded border px-1.5 text-xs lg:block"
          >
            /
          </kbd>
        )}
      </label>
      <Library components={inventory} blocks={patterns.blocks} />
      {appearance}
    </div>
  )

  return (
    <div
      data-ui-theme="studio"
      ref={gallery}
      className="scroll-mt-(--header-height)"
      data-gallery-ready={ready}
      data-studio-blue={accent === swatches[0]}
      data-studio-accent={accent}
      data-ui-motion={reduce ? "reduce" : "auto"}
    >
      {!current && <h1 className="sr-only">{exhibit.title}</h1>}
      <ExhibitTabs
        tab={tab}
        switchTab={navigation.switchTab}
        tools={tools}
        totals={{
          components: inventory.reduce(
            (sum, section) => sum + section.items.length,
            0
          ),
          blocks: patterns.blocks.length,
          templates: patterns.templates.length,
        }}
      >
        <ReducePreviewMotion.Provider value={reduce}>
          {template ? (
            <Suspense
              fallback={
                <p
                  className="py-12 text-center text-sm text-muted-foreground"
                  role="status"
                >
                  작업실을 불러오고 있어요.
                </p>
              }
            >
              {ready && (
                <TemplateStudio
                  screen={template.slug}
                  title={template.title}
                  accent={accent}
                  reduce={reduce}
                  appearance={appearance}
                  example={<StandaloneExample slug={template.slug} />}
                />
              )}
            </Suspense>
          ) : current ? (
            <Detail
              accent={accent}
              reduce={reduce}
              shared={shared}
              {...previewProps(current.slug)}
              key={current.slug}
              item={current}
              back={
                !slug && component
                  ? () => void set({ component: null })
                  : navigation.back
              }
              related={
                isComponentList ? relatedBlocks[current.slug] : undefined
              }
              neighbors={
                <DetailNeighbors
                  items={order}
                  slug={current.slug}
                  href={navigation.href}
                />
              }
              appearance={appearance}
            />
          ) : (
            <CategoryTabs
              label={exhibit.title + " 분류"}
              categories={categories}
              counts={counts}
              value={group}
              onChange={(next) =>
                filter({ group: next ? groupKey(next) : null }, true)
              }
            >
              <div
                role="status"
                className={
                  query && count
                    ? "mb-4 flex flex-wrap items-center gap-2 px-1 text-[13px] text-muted-foreground"
                    : "sr-only"
                }
              >
                <span>
                  {exhibit.title} 검색 결과{" "}
                  <strong className="font-semibold text-foreground tabular-nums">
                    {count}개
                  </strong>
                </span>
                {query && count > 0 && (
                  <span
                    aria-hidden
                    className="ms-auto hidden text-xs lg:inline"
                  >
                    ↑ ↓ 이동 · Enter 상세 보기
                  </span>
                )}
              </div>
              {tab === "templates" && component && (
                <p role="status" className="mb-5 text-sm text-muted-foreground">
                  이 화면을 찾지 못했어요. 목록에서 다시 선택해 주세요.
                </p>
              )}
              {isComponentList ? (
                <ComponentGrid
                  query={query}
                  sections={sections}
                  accent={accent}
                  edits={edits}
                  update={update}
                  connect={connect}
                  navigation={navigation}
                  filtered={Boolean(group)}
                />
              ) : (
                <PatternGrid
                  query={query}
                  items={matches}
                  onOpenTemplate={
                    tab === "templates"
                      ? (component) =>
                          void set(
                            { component },
                            { history: "push", scroll: false }
                          )
                      : undefined
                  }
                  navigation={navigation}
                  filtered={Boolean(group)}
                />
              )}
              {!count && (
                <div className="grid justify-items-center gap-4 py-16 text-sm">
                  <p className="text-base font-semibold">
                    조건에 맞는 {exhibit.title}
                    {isComponentList ? "가" : "이"} 없어요.
                  </p>
                  <div className="flex w-full min-w-0 flex-wrap items-center justify-center gap-2">
                    {q && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="max-w-full"
                        aria-label="검색어 지우기"
                        title="검색어 지우기"
                        onClick={() => clearFilters({ q: null })}
                      >
                        <span className="max-w-48 truncate">{q}</span>
                        <X aria-hidden />
                      </Button>
                    )}
                    {group && (
                      <Button
                        variant="secondary"
                        size="sm"
                        aria-label="분류 해제"
                        title="분류 해제"
                        onClick={() => clearFilters({ group: null })}
                      >
                        {group}
                        <X aria-hidden />
                      </Button>
                    )}
                    {q && group && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => clearFilters({ q: null, group: null })}
                      >
                        전체 보기
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </CategoryTabs>
          )}
        </ReducePreviewMotion.Provider>
      </ExhibitTabs>
    </div>
  )
}
