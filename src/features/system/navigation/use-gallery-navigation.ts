"use client"

import {
  startTransition,
  useCallback,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react"
import type { Route } from "next"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { createLoader, parseAsString, useQueryStates } from "nuqs"

import { ownerOf } from "@/features/system/data/example-groups"
import { exhibits, type Exhibit } from "@/features/system/data/showcase"

import { detailPath } from "./detail-path"
import {
  consumeGalleryRequest,
  requestFor,
  subscribeToGalleryRequest,
} from "./gallery-request"

const editable = {
  q: parseAsString.withDefault(""),
  group: parseAsString.withDefault(""),
  component: parseAsString.withDefault(""),
}
const readFilters = createLoader(editable)

export function useGalleryQuery() {
  const [values, set] = useQueryStates(editable)
  const pathname = usePathname()
  const current = useSearchParams()
  const requested = useSyncExternalStore(
    subscribeToGalleryRequest,
    () => requestFor(pathname),
    () => null
  )

  useLayoutEffect(() => {
    if (!requested || requested !== requestFor(location.pathname)) return
    if (location.search !== requested.search) {
      window.history.replaceState(null, "", requested)
    }
    // History updates synchronously, but the router reads it in a transition.
    if (current.toString() === requested.searchParams.toString()) {
      consumeGalleryRequest(requested)
    }
  }, [current, requested])

  // Never seed a local draft from a cached share URL while it is being
  // reconciled. Only the editable filters need optimistic nuqs updates.
  const params = requested?.searchParams ?? current
  return [
    {
      ...(requested ? readFilters(requested) : values),
      settings: params.get("settings") ?? "",
      accent: params.get("accent") ?? "",
      motion: params.get("motion") ?? "",
    },
    set,
  ] as const
}

type Position = {
  filters: string
  width: number
  scroll: number
  rail: number
  anchor?: string
  offset?: number
  opened?: string
}

function cardFor(root: HTMLElement, slug: string) {
  return root.querySelector<HTMLElement>(
    `[data-demo="${slug}"], [data-showcase-item="${slug}"], [data-block-suggestion="${slug}"]`
  )
}

function capture(
  root: HTMLElement,
  filters: string,
  opened?: string
): Position {
  const bar = root.querySelector(".showcase-categories")
  const edge = bar?.getBoundingClientRect().bottom ?? 0
  const anchor = opened
    ? cardFor(root, opened)
    : Array.from(
        root.querySelectorAll<HTMLElement>(
          "li[data-demo],li[data-showcase-item]"
        )
      ).find((card) => card.getBoundingClientRect().bottom > edge)
  return {
    filters,
    width: root.clientWidth,
    scroll: window.scrollY,
    rail: root.querySelector(".category-rail")?.scrollLeft ?? 0,
    anchor:
      anchor?.dataset.demo ??
      anchor?.dataset.showcaseItem ??
      anchor?.dataset.blockSuggestion,
    offset: anchor?.getBoundingClientRect().top,
    opened,
  }
}

// The height of lazy previews above the anchor can change just after mounting.
// Stop correcting as soon as the visitor takes control again.
function restore(root: HTMLElement, position: Position) {
  const card = position.anchor && cardFor(root, position.anchor)
  const sameWidth = position.width === root.clientWidth
  if (sameWidth) {
    root
      .querySelector(".category-rail")
      ?.scrollTo({ left: position.rail, behavior: "instant" })
  }
  if (
    !card ||
    !sameWidth ||
    position.offset === undefined ||
    !position.scroll
  ) {
    window.scrollTo({
      top: sameWidth && card ? position.scroll : 0,
      behavior: "instant",
    })
    return
  }
  const offset = position.offset
  const align = () => {
    const delta = card.getBoundingClientRect().top - offset
    if (Math.abs(delta) > 1)
      window.scrollBy({ top: delta, behavior: "instant" })
  }
  align()
  const resize = new ResizeObserver(align)
  resize.observe(root)
  const controller = new AbortController()
  const timer = window.setTimeout(stop, 1000)
  function stop() {
    window.clearTimeout(timer)
    controller.abort()
    resize.disconnect()
  }
  for (const type of ["pointerdown", "wheel", "keydown", "touchstart"]) {
    window.addEventListener(type, stop, {
      signal: controller.signal,
      passive: true,
    })
  }
  return stop
}

type FilterChange = { q?: string | null; group?: string | null }
type PendingFilter = { follow?: () => void }

export function useGalleryNavigation(
  tab: Exhibit,
  detail: string | undefined,
  q: string,
  group: string | null,
  set: (
    values: FilterChange,
    options: { scroll: boolean; startTransition: typeof startTransition }
  ) => Promise<URLSearchParams>
) {
  const router = useRouter()
  const gallery = useRef<HTMLDivElement>(null)
  const positions = useRef(new Map<Exhibit, Position>())
  const previous = useRef({ tab, detail })
  const returnTarget = useRef<HTMLElement | null>(null)
  const selectedTab = useRef<Exhibit | undefined>(undefined)
  const openedFromList = useRef<{ slug: string; tab: Exhibit } | undefined>(
    undefined
  )
  const pending = useRef<PendingFilter | null>(null)
  const params = new URLSearchParams()
  if (group) params.set("group", group)
  if (q) params.set("q", q)
  const filters = params.size ? "?" + params.toString() : ""

  // nuqs renders results before its throttled history write. Don't push a
  // detail or tab until the outgoing entry holds the filters we displayed.
  // A newer edit supersedes both the old write and its queued destination.
  // A late replaceState would cancel a slower App Router navigation. Guard
  // the history write itself, not only the caption that follows its promise.
  const writeFilter = useCallback<typeof startTransition>((write) => {
    if (pending.current) startTransition(write)
  }, [])
  const filter = useCallback(
    (values: FilterChange, scroll = false) => {
      const change: PendingFilter = {}
      pending.current = change
      const finish = (applied: boolean) => {
        if (pending.current !== change) return
        pending.current = null
        if (applied && gallery.current) change.follow?.()
      }
      void set(values, { scroll, startTransition: writeFilter }).then(
        () => finish(true),
        () => finish(false)
      )
    },
    [set, writeFilter]
  )

  useLayoutEffect(() => {
    // Only a route commit can invalidate the launch. A list's pending paint
    // may run after Enter captured the card and before the detail arrives.
    if (openedFromList.current?.slug !== detail)
      openedFromList.current = undefined

    // nuqs resolves (rather than rejects) cancelled writes on history traversal.
    // Browser Back must win over any destination waiting for a filter change.
    const cancel = () => {
      pending.current = null
    }
    const unsubscribe = subscribeToGalleryRequest((started) => {
      if (started) cancel()
    })
    window.addEventListener("popstate", cancel, true)
    return () => {
      unsubscribe()
      window.removeEventListener("popstate", cancel, true)
      cancel()
    }
  }, [tab, detail])

  function remember(opened?: string) {
    openedFromList.current = opened ? { slug: opened, tab } : undefined
    if (!detail && gallery.current) {
      positions.current.set(
        tab,
        capture(gallery.current, filters, opened && (ownerOf(opened) ?? opened))
      )
    }
  }

  function switchTab(next: string) {
    const target = exhibits.find((entry) => entry.ready && entry.id === next)
    if (!target || target.id === tab) return
    if (pending.current) {
      pending.current.follow = () => switchTab(next)
      return
    }
    remember()
    selectedTab.current = target.id
    const saved = positions.current.get(target.id)
    const route = (target.path + (saved?.filters ?? "")) as Route
    router.push(route, { scroll: false })
  }

  function href(slug: string) {
    if (tab === "templates")
      return ("/components/templates" +
        filters +
        (filters ? "&" : "?") +
        "component=" +
        slug) as Route
    const destination = slug.startsWith("block-") ? "blocks" : "components"
    const search =
      destination === "blocks" && tab === "components"
        ? q
          ? "?" + new URLSearchParams({ q })
          : ""
        : filters
    const base = detailPath(destination, slug)
    return (base +
      (base.includes("?") ? search.replace("?", "&") : search)) as Route
  }

  function open(
    event: { preventDefault(): void },
    slug: string,
    openTemplate?: (slug: string) => void
  ) {
    if (pending.current) {
      event.preventDefault()
      pending.current.follow = () => {
        remember(slug)
        if (openTemplate) openTemplate(slug)
        else router.push(href(slug), { scroll: false })
      }
      return
    }
    remember(slug)
    // Only templates use a same-route query change. Leave ordinary links
    // and modified clicks to the router and browser.
    if (openTemplate) {
      event.preventDefault()
      openTemplate(slug)
    }
  }

  function back() {
    // A component search can open a task whose detail lives on the blocks tab.
    const launch = openedFromList.current
    const saved = launch && positions.current.get(launch.tab)
    if (
      launch?.slug === detail &&
      saved?.opened === (detail && (ownerOf(detail) ?? detail)) &&
      saved?.filters === filters
    ) {
      router.back()
      return
    }
    const path = exhibits.find((entry) => entry.id === tab)!.path
    router.replace((path + filters) as Route, { scroll: false })
  }

  useLayoutEffect(() => {
    const root = gallery.current
    if (!root) return
    // Radix mounts the selected panel after the parent's layout effects.
    // Wait for the panel before measuring cards or applying focus.
    let cleanup: (() => void) | undefined
    const from = previous.current
    // Back can commit before the heading's first paint. Remember the detail
    // now, but only consume the return position once the list is measurable.
    if (detail) previous.current = { tab, detail }
    const frame = requestAnimationFrame(() => {
      if (detail) {
        returnTarget.current = null
        if (location.hash) return
        if (from.detail !== detail || from.tab !== tab)
          window.scrollTo({ top: 0, behavior: "instant" })
        if (!root.querySelector(".showcase-doc :focus")) {
          root
            .querySelector<HTMLElement>("#component-heading")
            ?.focus({ preventScroll: true })
        }
        return
      }
      previous.current = { tab, detail }
      if (from.tab === tab && !from.detail) {
        // Suspense can briefly hide the just-restored list during navigation.
        // Reclaim lost focus only if the original card is still mounted.
        if (
          document.activeElement === document.body &&
          returnTarget.current?.isConnected
        )
          returnTarget.current.focus({ preventScroll: true })
        returnTarget.current = null
        return
      }
      returnTarget.current = null
      const saved = positions.current.get(tab)
      const owner = from.detail && (ownerOf(from.detail) ?? from.detail)
      const returning =
        from.tab === tab
          ? tab === "templates" && saved?.filters === filters && saved.opened
            ? saved.opened
            : owner
          : saved?.opened === owner
            ? owner
            : undefined
      const explicit = selectedTab.current === tab
      selectedTab.current = undefined
      const matching =
        saved?.filters === filters && (!returning || saved.opened === returning)
      cleanup = matching ? restore(root, saved) : undefined
      if (returning) {
        const card = cardFor(root, returning)
        const caption = card?.matches(".showcase-caption")
          ? card
          : card?.querySelector<HTMLElement>(".showcase-caption")
        if (caption) {
          if (!matching || saved.width !== root.clientWidth)
            caption.scrollIntoView({ block: "center", behavior: "instant" })
          returnTarget.current = caption
          caption.focus({ preventScroll: true })
          return
        }
      }
      // Without a saved position, let native back/forward keep its scroll restoration.
      if (!matching && (explicit || returning))
        window.scrollTo({ top: 0, behavior: "instant" })
      root
        .querySelector<HTMLElement>("[data-showcase-nav] [aria-selected=true]")
        ?.focus({ preventScroll: true })
    })
    return () => {
      cancelAnimationFrame(frame)
      cleanup?.()
    }
  }, [tab, detail, filters])

  return { gallery, filter, switchTab, open, href, back }
}
