"use client"

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react"
import { useParams, useSelectedLayoutSegment } from "next/navigation"
import { Search, X } from "lucide-react"

import { SITE_INFO } from "@/config/site"
import { palette } from "@/config/studio"
import { cn } from "@/lib/utils"
import { useIsClient } from "@/hooks/use-is-client"
import { Button } from "@/components/ui/button"
import { ColorSwatchPicker } from "@/components/ui/color-picker"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/sml/switch"
import type { Entry } from "@/features/playground/catalog"
import { ReducePreviewMotion } from "@/features/playground/demo"
import {
  examplesOf,
  matchingBlocks,
  ownerOf,
  owningBlock,
} from "@/features/system/data/example-groups"
import {
  extra,
  groupComponents,
  groupKey,
  groups,
  normalize,
  resolveGroup,
  showcaseSections,
} from "@/features/system/data/groups"
import {
  blockGroup,
  blockGroups,
  exhibits,
  featuredBlocks,
  patterns,
} from "@/features/system/data/showcase"
import { Detail } from "@/features/system/detail/detail"
import { resolveDetail } from "@/features/system/detail/resolve-detail"
import { DetailNeighbors } from "@/features/system/navigation/detail-navigation"
import {
  useGalleryNavigation,
  useGalleryQuery,
} from "@/features/system/navigation/use-gallery-navigation"
import { StandaloneExample } from "@/features/system/preview/example"
import { observeHints } from "@/features/system/preview/preview-motion"
import { searchMatches } from "@/features/system/search/search"
import { useSearchShortcuts } from "@/features/system/search/use-search-shortcuts"

import { BlockSuggestions } from "./block-suggestions"
import { CategoryTabs } from "./category-tabs"
import { ComponentGrid } from "./component-grid"
import { Directory, directoryRows } from "./directory"
import { ExhibitTabs } from "./exhibit-tabs"
import { swatches, type Edits } from "./model"
import { decodeSettings, type Values } from "./options"
import { PatternGrid } from "./pattern-grid"

const TemplateStudio = lazy(() => import("@/features/system/studio"))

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
  const routeTab = exhibit.id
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
  const documentSlug = slug || component
  const documentEntry =
    routeTab === "components" && documentSlug
      ? entries.find((entry) => entry.slug === documentSlug)
      : undefined
  const current = documentEntry
    ? extra(documentEntry)
    : resolveDetail(
        routeTab,
        slug ? (routeTab === "blocks" ? "block-" + slug : slug) : component
      )
  const parentBlock =
    routeTab !== "templates" && current ? owningBlock(current.slug) : undefined
  const tab = parentBlock ? "blocks" : routeTab
  const owner = current && ownerOf(current.slug)
  // The static list metadata cannot see the legacy component query parameter.
  const queryTitle =
    !slug && component && current?.title && routeTab === "components"
      ? current.name
      : undefined
  useEffect(() => {
    if (!queryTitle) return
    const previous = document.title
    const title = queryTitle + " – " + SITE_INFO.name
    document.title = title
    return () => {
      if (document.title === title) document.title = previous
    }
  }, [queryTitle])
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
  const inventory = useMemo(() => groupComponents(entries, "", ""), [entries])
  const requested = resolveGroup(categories, requestedGroup)
  // Old links can specify the former category of a moved example.
  const ownerGroup =
    (parentBlock && blockGroup(parentBlock.slug)) ??
    (owner &&
      inventory.find((section) =>
        section.items.some((item) => item.slug === owner)
      )?.group)
  const group = requested && ownerGroup ? ownerGroup : requested
  const query = normalize(q)
  const suggestions = useMemo(
    () => (isComponentList && !current ? matchingBlocks(query) : []),
    [isComponentList, current, query]
  )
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
  const directory = useMemo(
    () =>
      tab === "templates" || group
        ? []
        : directoryRows(tab === "blocks", query),
    [group, query, tab]
  )
  const patternItems =
    tab === "components"
      ? null
      : tab === "blocks"
        ? featuredBlocks
        : patterns.templates
  const results = useMemo(
    () =>
      !patternItems
        ? []
        : searchMatches<
            | (typeof featuredBlocks)[number]
            | (typeof patterns.templates)[number]
          >(
            patternItems,
            query,
            (item) =>
              "group" in item
                ? [item.description, item.group, item.keywords]
                : [item.description],
            examplesOf
          ).map(({ item, exampleSlug, exampleName }) => ({
            ...item,
            exampleSlug,
            exampleName,
          })),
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
  useSearchShortcuts(gallery, onList, query)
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
          blocks: featuredBlocks.length,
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
                !slug && component && (!parentBlock || routeTab === "blocks")
                  ? () => void set({ component: null })
                  : navigation.back
              }
              href={navigation.href}
              related={
                isComponentList ? relatedBlocks[current.slug] : undefined
              }
              neighbors={
                <DetailNeighbors
                  items={order}
                  slug={owner ?? current.slug}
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
                    {count +
                      (query ? directory.length + suggestions.length : 0)}
                    개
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
              {!query && !group && directory.length > 0 && (
                <a href="#related-collections" className="directory-jump">
                  {isComponentList ? "디자인 기준" : "연결 화면"}{" "}
                  <span>{directory.length}</span> ↓
                </a>
              )}
              {suggestions.length > 0 && !count && (
                <BlockSuggestions
                  hits={suggestions}
                  query={query}
                  navigation={navigation}
                />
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
              {count > 0 && suggestions.length > 0 && (
                <BlockSuggestions
                  hits={suggestions}
                  query={query}
                  navigation={navigation}
                />
              )}
              <Directory
                rows={directory}
                navigation={navigation}
                blocks={tab === "blocks"}
              />
              {!count && !suggestions.length && !directory.length && (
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
