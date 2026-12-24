"use client"

import { useLayoutEffect, useRef } from "react"
import type { Route } from "next"
import { useRouter } from "next/navigation"

import { detailPath } from "./detail-path"
import { numberExamples } from "./samples"
import { exhibits, type Exhibit } from "./showcase"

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
    `[data-demo="${slug}"], [data-showcase-item="${slug}"]`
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
    anchor: anchor?.dataset.demo ?? anchor?.dataset.showcaseItem,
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

export function useGalleryNavigation(
  tab: Exhibit,
  detail: string | undefined,
  q: string,
  group: string | null
) {
  const router = useRouter()
  const gallery = useRef<HTMLDivElement>(null)
  const positions = useRef(new Map<Exhibit, Position>())
  const previous = useRef({ tab, detail })
  const returnTarget = useRef<HTMLElement | null>(null)
  const selectedTab = useRef<Exhibit | undefined>(undefined)
  const openedFromList = useRef<string | undefined>(undefined)
  const params = new URLSearchParams()
  if (group) params.set("group", group)
  if (q) params.set("q", q)
  const filters = params.size ? "?" + params.toString() : ""

  function remember(opened?: string) {
    openedFromList.current = opened
    if (!detail && gallery.current)
      positions.current.set(tab, capture(gallery.current, filters, opened))
  }

  function switchTab(next: string) {
    const target = exhibits.find((entry) => entry.ready && entry.id === next)
    if (!target || target.id === tab) return
    remember()
    selectedTab.current = target.id
    const saved = positions.current.get(target.id)
    router.push((target.path + (saved?.filters ?? "")) as Route, {
      scroll: false,
    })
  }

  function href(slug: string) {
    if (tab === "templates")
      return ("/components/templates" +
        filters +
        (filters ? "&" : "?") +
        "component=" +
        slug) as Route
    return (detailPath(tab, slug) + filters) as Route
  }

  function back() {
    const saved = positions.current.get(tab)
    if (
      openedFromList.current === detail &&
      saved?.opened === detail &&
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
    const frame = requestAnimationFrame(() => {
      const from = previous.current
      previous.current = { tab, detail }
      if (detail) {
        if (from.detail && from.detail !== detail)
          openedFromList.current = undefined
        returnTarget.current = null
        if (location.hash) return
        if (from.detail !== detail || from.tab !== tab)
          window.scrollTo({ top: 0, behavior: "instant" })
        root
          .querySelector<HTMLElement>("#component-heading")
          ?.focus({ preventScroll: true })
        return
      }
      openedFromList.current = undefined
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
      const returning = from.tab === tab && from.detail
      const explicit = selectedTab.current === tab
      selectedTab.current = undefined
      const matching =
        saved?.filters === filters && (!returning || saved.opened === returning)
      cleanup = matching ? restore(root, saved) : undefined
      if (returning) {
        const owner =
          numberExamples.find((row) => row.slug === returning)?.owner ??
          returning
        const caption = cardFor(root, owner)?.querySelector<HTMLElement>(
          ".showcase-caption"
        )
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

  return { gallery, switchTab, remember, href, back }
}
