"use client"

import {
  memo,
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
import { ArrowLeft, Maximize2, RotateCcw, Search } from "lucide-react"
import { parseAsString, useQueryStates } from "nuqs"

import { cn } from "@/lib/utils"
import { useIsClient } from "@/hooks/use-is-client"
import { Button } from "@/components/ui/button"
import { ColorSwatchPicker } from "@/components/ui/color-picker"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Entry } from "@/features/playground/catalog"
import { ReducePreviewMotion } from "@/features/playground/demo"
import { PlaygroundCard } from "@/features/playground/gallery"

import { BlockLinks, BlockStage } from "./block-preview"
import catalog from "./catalog.json"
import { CategoryTabs } from "./category-tabs"
import { DetailNeighbors, ShareDetail } from "./detail-navigation"
import { ExamplePanel, InstallPanel } from "./example-panel"
import { examples } from "./examples"
import {
  groupComponents,
  groupKey,
  groups,
  normalize,
  resolveGroup,
  showcaseSections,
} from "./groups"
import { exampleSource, options, type Values } from "./options"
import { PatternGrid } from "./pattern-grid"
import { PreviewCollection, PreviewFrame } from "./preview"
import { observeHints, previewMode } from "./preview-motion"
import { RelatedBlocks } from "./related-blocks"
import { RelatedSamples, sampleLink } from "./related-samples"
import { scenarios } from "./scenarios"
import { Settings } from "./settings"
import {
  archivedBlocks,
  blockGroups,
  exhibits,
  patterns,
  type Block,
  type Exhibit,
} from "./showcase"
import { UsageGuide, type Usage } from "./usage"
import { useGalleryNavigation } from "./use-gallery-navigation"

const palette: Record<string, string> = {
  "#0084ff": "파랑",
  "#7045d9": "보라",
  "#bd3166": "라즈베리",
  "#007960": "청록",
  "#414757": "차콜",
}
const swatches = Object.keys(palette)
type Item = Pick<
  (typeof catalog)[number],
  "name" | "slug" | "group" | "keywords"
> & { title?: string; frame?: string; block?: Block }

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

function Resources({ item, values }: Pick<PreviewProps, "item" | "values">) {
  const [raw, setCode] = useState<string | null>("")
  const [usage, setUsage] = useState<Usage[]>([])
  const code = raw && exampleSource(raw, item.slug, values)
  const [attempt, retry] = useState(0)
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
        const content = data.files[0]?.content
        if (!content) throw new Error("빈 예제")
        setCode(content)
        setUsage(data.meta?.usage ?? [])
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
        command={
          "npx shadcn@latest add " + getRegistryItemUrl("demo-" + item.slug)
        }
      />
      {item.block && <BlockLinks usage={usage} />}
      <UsageGuide
        usage={usage}
        group={item.group}
        slug={item.slug}
        note={item.block?.note}
      />
      <ExamplePanel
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
  appearance,
  related,
  neighbors,
  expanded,
  item,
  back,
  values,
  change,
}: PreviewProps & {
  back: () => void
  expanded?: boolean
  appearance: ReactNode
  related?: string[]
  neighbors: ReactNode
}) {
  const [revision, reset] = useState(0)
  return (
    <article className="showcase-doc">
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <button type="button" className="showcase-doc-back" onClick={back}>
          <ArrowLeft size={16} aria-hidden="true" />
          목록으로
        </button>
        {appearance}
      </div>
      <header className="showcase-doc-heading flex items-center justify-between gap-2">
        <h2
          id="component-heading"
          tabIndex={-1}
          className="showcase-doc-title min-w-0 wrap-anywhere break-keep outline-none"
        >
          {item.title ?? item.name}
          {item.title && <span lang="en">{item.name}</span>}
        </h2>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          {!expanded && (item.block || item.title) && (
            <ShareDetail slug={item.slug} block={!!item.block} />
          )}
          <button
            type="button"
            className="showcase-reset"
            title="예제 초기화"
            onClick={() => {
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
          {expanded && (
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" variant="secondary">
                  <Maximize2 className="size-3.5" />
                  크게 보기
                </Button>
              </DialogTrigger>
              <DialogContent
                aria-describedby={undefined}
                className="h-[min(94dvh,60rem)] w-[96vw] max-w-none grid-rows-[auto_1fr] p-4 sm:max-w-7xl sm:p-7"
              >
                <DialogTitle className="pe-8">
                  {item.title ?? item.name}
                </DialogTitle>
                <div
                  data-ui-theme="studio"
                  className="grid min-w-0 items-center"
                >
                  <Example item={item} values={values} change={change} detail />
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </header>
      {item.block ? (
        <BlockStage item={item.block} revision={revision} />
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
              <span className="showcase-doc-controls-title" aria-hidden="true">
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
      <RelatedBlocks slugs={related} />
      {neighbors}
    </article>
  )
}

function ComponentGrid({
  sections,
  accent,
  edits,
  update,
  connect,
  navigation,
  filtered,
}: {
  sections: ReturnType<typeof showcaseSections>
  accent: string
  edits: Edits
  update: Dispatch<SetStateAction<Edits>>
  connect: (root: HTMLElement) => ReturnType<typeof observeHints>
  navigation: Pick<ReturnType<typeof useGalleryNavigation>, "href" | "remember">
  filtered: boolean
}) {
  return (
    <PreviewCollection inventory={sections} connect={connect}>
      {sections.map(({ group, items }) => (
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
            {items.map((item) => (
              <li
                className="group/card flex min-w-0 flex-col"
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
                    <Link
                      href={navigation.href(item.slug)}
                      prefetch={false}
                      scroll={false}
                      data-show-code=""
                      className="showcase-caption"
                      onNavigate={() => navigation.remember(item.slug)}
                    >
                      <span>{item.title}</span>
                      <span lang="en">{item.name}</span>
                    </Link>
                  </>
                )}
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
  const segment = useSelectedLayoutSegment()
  const { slug } = useParams<{ slug?: string }>()
  const exhibit = exhibits.find((entry) => entry.id === segment) ?? exhibits[0]
  const tab = exhibit.id
  const [{ q, group: requestedGroup, component }, set] = useQueryStates({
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

  // Legacy ?component= links keep working alongside the public detail paths.
  const current = resolveDetail(
    tab,
    slug ? (tab === "blocks" ? "block-" + slug : slug) : component
  )
  const isComponentList = tab === "components"
  const categories: readonly string[] = isComponentList
    ? groups
    : tab === "blocks"
      ? blockGroups
      : []
  const group = resolveGroup(categories, requestedGroup)
  useEffect(() => {
    const key = groupKey(group)
    if (key && key !== requestedGroup)
      void set({ group: key }, { history: "replace", scroll: false })
  }, [group, requestedGroup, set])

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
        : patternItems.filter((item) => {
            if (!query) return true
            const block = "group" in item ? item : undefined
            return normalize(
              [
                item.title,
                item.description,
                item.slug,
                block?.name,
                block?.group,
                block?.keywords,
              ].join(" ")
            ).includes(query)
          }),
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
        "flex items-center justify-between gap-2 text-xs text-muted-foreground md:gap-5",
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
    groupKey(group)
  )
  const { gallery } = navigation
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
    void set({ q: value || null })
  }
  const searchLabel = exhibit.title + " 검색"
  const tools = !current && (
    <div className="flex w-full min-w-0 flex-wrap items-center justify-end gap-1.5 pt-3 sm:gap-4 md:w-auto md:flex-1 md:flex-nowrap md:pt-0 md:pb-2">
      {" "}
      <label className="flex h-10 min-w-0 flex-1 basis-full items-center gap-2 rounded-full border border-foreground/10 bg-background px-3.5 text-muted-foreground focus-within:ring-2 focus-within:ring-ring max-[380px]:gap-1.5 max-[380px]:px-2.5 sm:basis-0 md:max-w-64">
        <Search aria-hidden className="size-4 shrink-0" />
        <Input
          type="search"
          aria-label={searchLabel}
          placeholder={searchLabel}
          className="flex-1 border-none bg-transparent px-0 shadow-none placeholder:text-sm focus-visible:ring-0"
          value={q}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && !e.nativeEvent.isComposing) search("")
          }}
        />
      </label>
      {appearance}
    </div>
  )

  return (
    <div
      data-ui-theme="studio"
      ref={gallery}
      className="scroll-mt-(--header-height)"
      data-gallery-ready={useIsClient()}
      data-studio-blue={accent === swatches[0]}
      data-ui-motion={reduce ? "reduce" : "auto"}
    >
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
          {current ? (
            <Detail
              {...previewProps(current.slug)}
              key={current.slug}
              item={current}
              expanded={tab === "templates"}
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
                set({ group: next ? groupKey(next) : null }, { scroll: true })
              }
            >
              <span className="sr-only" role="status">
                검색 결과 {count}개
              </span>
              {isComponentList ? (
                <ComponentGrid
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
                  items={matches}
                  templates={tab === "templates"}
                  navigation={navigation}
                  filtered={Boolean(group)}
                />
              )}
              {!count && (
                <div className="grid justify-items-center gap-3 py-20 text-sm">
                  <p>
                    조건에 맞는 {exhibit.title}
                    {isComponentList ? "가" : "이"} 없어요.
                  </p>
                  <div className="flex items-center gap-2">
                    {q && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => search("")}
                      >
                        검색어 지우기
                      </Button>
                    )}
                    {(!q || Boolean(group)) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => set({ q: null, group: null })}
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
