"use client"

import {
  lazy,
  memo,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
} from "react"
import Link from "next/link"
import {
  ArrowUpRight,
  ExternalLink,
  Maximize2,
  Minimize2,
  Monitor,
  RotateCcw,
  Scaling,
  Smartphone,
  Tablet,
} from "lucide-react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Slider } from "@/components/sml/slider"
import { usedComponents } from "@/features/system/data/block-usage"
import type { Block } from "@/features/system/data/showcase"
import type { Usage } from "@/features/system/installation/usage"
import { detailPath } from "@/features/system/navigation/detail-path"

import { PreviewFrame } from "./preview-frame"

const views: Record<Block["slug"], ComponentType> = {
  "block-public-profile": lazy(
    () => import("@/features/system/blocks/public-profile")
  ),
  "block-sign-up": lazy(() => import("@/features/system/blocks/sign-up")),
  "block-reset-password": lazy(
    () => import("@/features/system/blocks/reset-password")
  ),
  "block-create-workspace": lazy(
    () => import("@/features/system/blocks/create-workspace")
  ),
  "block-invite-team": lazy(
    () => import("@/features/system/blocks/invite-team")
  ),
  "block-interests": lazy(() => import("@/features/system/blocks/interests")),
  "block-checklist": lazy(() => import("@/features/system/blocks/checklist")),
  "block-edit-profile": lazy(
    () => import("@/features/system/blocks/edit-profile")
  ),
  "block-profile-photo": lazy(
    () => import("@/features/system/blocks/profile-photo")
  ),
  "block-contacts": lazy(() => import("@/features/system/blocks/contacts")),
  "block-verify-code": lazy(
    () => import("@/features/system/blocks/verify-code")
  ),
  "block-reauth": lazy(() => import("@/features/system/blocks/reauth")),
  "block-appearance": lazy(() => import("@/features/system/blocks/appearance")),
  "block-devices": lazy(() => import("@/features/system/blocks/devices")),
  "block-integrations": lazy(
    () => import("@/features/system/blocks/integrations")
  ),
  "block-delete-workspace": lazy(
    () => import("@/features/system/blocks/delete-workspace")
  ),
  "block-sign-in": lazy(() => import("@/features/system/blocks/sign-in")),
  "block-notifications": lazy(
    () => import("@/features/system/blocks/notifications")
  ),
  "block-analytics": lazy(() => import("@/features/system/blocks/analytics")),
  "block-members": lazy(() => import("@/features/system/blocks/members")),
  "block-composer": lazy(() => import("@/features/system/blocks/composer")),
  "block-execution": lazy(() => import("@/features/system/blocks/execution")),
  "block-invoices": lazy(() => import("@/features/system/blocks/invoices")),
  "block-usage-limit": lazy(
    () => import("@/features/system/blocks/usage-limit")
  ),
  "block-first-record": lazy(
    () => import("@/features/system/blocks/first-record")
  ),
  "block-save-conflict": lazy(
    () => import("@/features/system/blocks/save-conflict")
  ),
  "block-service-status": lazy(
    () => import("@/features/system/blocks/service-status")
  ),
  "block-feedback": lazy(() => import("@/features/system/blocks/feedback")),
  "block-plans": lazy(() => import("@/features/system/blocks/plans")),
  "block-payment-methods": lazy(
    () => import("@/features/system/blocks/payment-methods")
  ),
  "block-answer-comparison": lazy(
    () => import("@/features/system/blocks/answer-comparison")
  ),
  "block-draft-review": lazy(
    () => import("@/features/system/blocks/draft-review")
  ),
  "block-voice-query": lazy(
    () => import("@/features/system/blocks/voice-query")
  ),
  "block-schedule": lazy(() => import("@/features/system/blocks/schedule")),
  "block-tasks": lazy(() => import("@/features/system/blocks/tasks")),
  "block-task-board": lazy(() => import("@/features/system/blocks/task-board")),
  "block-file-explorer": lazy(
    () => import("@/features/system/blocks/file-explorer")
  ),
  "block-notes": lazy(() => import("@/features/system/blocks/notes")),
  "block-inbox": lazy(() => import("@/features/system/blocks/inbox")),
  "block-comments": lazy(() => import("@/features/system/blocks/comments")),
  "block-conversations": lazy(
    () => import("@/features/system/blocks/conversations")
  ),
  "block-sharing": lazy(() => import("@/features/system/blocks/sharing")),
  "block-cited-answer": lazy(
    () => import("@/features/system/blocks/cited-answer")
  ),
  "block-tool-history": lazy(
    () => import("@/features/system/blocks/tool-history")
  ),
  "block-funnel": lazy(() => import("@/features/system/blocks/funnel")),
  "block-comparison": lazy(() => import("@/features/system/blocks/comparison")),
  "block-booking": lazy(() => import("@/features/system/blocks/booking")),
  "block-address": lazy(() => import("@/features/system/blocks/address")),
  "block-application": lazy(
    () => import("@/features/system/blocks/application")
  ),
  "block-file-submit": lazy(
    () => import("@/features/system/blocks/file-submit")
  ),
  "block-conditions": lazy(() => import("@/features/system/blocks/conditions")),
  "block-records": lazy(() => import("@/features/system/blocks/records")),
  "block-saved-filters": lazy(
    () => import("@/features/system/blocks/saved-filters")
  ),
  "block-history": lazy(() => import("@/features/system/blocks/history")),
  "block-import-data": lazy(
    () => import("@/features/system/blocks/import-data")
  ),
  "block-goal": lazy(() => import("@/features/system/blocks/goal")),
  "block-acquisition": lazy(
    () => import("@/features/system/blocks/acquisition")
  ),
  "block-sidebar": lazy(() => import("@/features/system/blocks/sidebar")),
  "block-workspace-switcher": lazy(
    () => import("@/features/system/blocks/workspace-switcher")
  ),
  "block-quick-command": lazy(
    () => import("@/features/system/blocks/quick-command")
  ),
  "block-breadcrumbs": lazy(
    () => import("@/features/system/blocks/breadcrumbs")
  ),
  "block-section-nav": lazy(
    () => import("@/features/system/blocks/section-nav")
  ),
}

export const BlockView = memo(function BlockView({ item }: { item: Block }) {
  const View = views[item.slug]
  return <View />
})

const sizes = [
  { label: "자동 맞춤", width: 0, icon: Scaling },
  { label: "데스크톱", width: 1024, icon: Monitor },
  { label: "태블릿", width: 768, icon: Tablet },
  { label: "모바일", width: 375, icon: Smartphone },
]
const minimum = 320

function observeBottomNav(stage: HTMLElement) {
  const nav = document.querySelector('[data-slot="site-bottom-nav"]')
  const header = stage.closest("main")?.previousElementSibling
  const viewport = window.visualViewport
  let frame = 0
  let activeForm: HTMLFormElement | null = null

  function visibleBottom() {
    const bar = nav?.getBoundingClientRect()
    const edge = viewport ? viewport.offsetTop + viewport.height : innerHeight
    return bar?.width ? Math.min(edge, bar.top) : edge
  }

  function submitRect() {
    return activeForm
      ?.querySelector('button[type="submit"]:enabled')
      ?.getBoundingClientRect()
  }

  function reveal(event: Event) {
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      const active = document.activeElement
      const control =
        active instanceof HTMLElement && stage.contains(active)
          ? active
          : target
      activeForm = control.closest("form")
      const rect = control.getBoundingClientRect()
      if (!rect.width || rect.top >= innerHeight) return

      // Selecting a value can enable the form action without focusing it.
      const top = Math.max(
        header?.getBoundingClientRect().bottom ?? 0,
        viewport?.offsetTop ?? 0
      )
      const bottom = Math.max(rect.bottom, submitRect()?.bottom ?? 0)
      const offset = Math.min(bottom - visibleBottom() + 8, rect.top - top - 8)
      if (offset > 0) window.scrollBy({ top: offset, behavior: "instant" })
    })
  }

  function settle() {
    if (!activeForm || !stage.contains(activeForm) || window.scrollY <= 0)
      return
    const action = submitRect()
    const bottom = visibleBottom()
    // Leave a deliberate scroll away from the form alone.
    if (
      action?.width &&
      action.top < innerHeight &&
      action.bottom > bottom &&
      action.top < bottom + action.height
    ) {
      window.scrollBy({ top: action.bottom - bottom + 8, behavior: "instant" })
    }
  }

  stage.addEventListener("focusin", reveal)
  stage.addEventListener("click", reveal)
  document.addEventListener("scrollend", settle)
  viewport?.addEventListener("resize", settle)
  return () => {
    cancelAnimationFrame(frame)
    stage.removeEventListener("focusin", reveal)
    stage.removeEventListener("click", reveal)
    document.removeEventListener("scrollend", settle)
    viewport?.removeEventListener("resize", settle)
  }
}

// Keep one mounted example across viewport changes and enlargement. Portals
// for menus and dialogs remain in the document, above the enlarged surface.
export function BlockStage({
  item,
  revision = 0,
  accent,
  reduce,
  detached = false,
}: {
  item: Block
  revision?: number
  accent?: string
  reduce?: boolean
  detached?: boolean
}) {
  const [size, resize] = useState(0)
  const [available, measure] = useState(0)
  const [actual, report] = useState(0)
  const [resizing, setResizing] = useState(false)
  const [reset, setReset] = useState(0)
  const [expanded, expand] = useState(false)
  const root = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; width: number } | null>(null)
  const wasExpanded = useRef(false)
  const maximum = Math.max(1440, available, size)
  const lower = Math.min(minimum, available || minimum)
  const width = size || available
  const preview = new URLSearchParams()
  if (accent) preview.set("accent", accent)
  if (reduce) preview.set("reduce", "1")

  useLayoutEffect(() => {
    const outer = viewport.current
    const inner = canvas.current
    if (!outer || !inner) return
    const observer = new ResizeObserver(() => {
      measure(outer.clientWidth)
      report(inner.clientWidth)
    })
    observer.observe(outer)
    observer.observe(inner)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (viewport.current && !expanded && !detached)
      return observeBottomNav(viewport.current)
  }, [expanded, detached])

  function select(next: number) {
    setResizing(false)
    resize(next)
    if (viewport.current) viewport.current.scrollLeft = 0
  }

  function adjust(next: number) {
    setResizing(true)
    resize(Math.min(maximum, Math.max(lower, next)))
  }

  useLayoutEffect(() => {
    if (!expanded) {
      if (wasExpanded.current) trigger.current?.focus({ preventScroll: true })
      wasExpanded.current = false
      return
    }
    if (!root.current) return
    wasExpanded.current = true
    const siblings: HTMLElement[] = []
    let branch: HTMLElement = root.current
    while (branch.parentElement && branch !== document.body) {
      for (const node of branch.parentElement.children) {
        if (
          node !== branch &&
          node instanceof HTMLElement &&
          !node.inert &&
          node.id !== "site-notifications" &&
          !node.matches("script,style,link,[data-radix-popper-content-wrapper]")
        ) {
          node.inert = true
          siblings.push(node)
        }
      }
      branch = branch.parentElement
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    trigger.current?.focus({ preventScroll: true })
    const escape = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        event.target instanceof Node &&
        root.current?.contains(event.target)
      )
        expand(false)
    }
    window.addEventListener("keydown", escape)
    return () => {
      siblings.forEach((node) => {
        node.inert = false
      })
      document.body.style.overflow = previous
      window.removeEventListener("keydown", escape)
    }
  }, [expanded])
  return (
    <section
      ref={root}
      aria-label={item.title + " 미리보기"}
      className="block-studio"
      data-expanded={expanded}
      data-detached={detached}
      data-resizing={resizing}
      role={expanded ? "dialog" : "region"}
      aria-modal={expanded || undefined}
      aria-owns={expanded ? "site-notifications" : undefined}
    >
      <div className="block-tools">
        <span className="block-label text-sm font-medium">
          {expanded || detached ? item.title : "미리보기"}
        </span>
        <div className="block-sizing">
          <Slider
            className="block-range"
            labels={["미리보기 너비 조절 (픽셀)"]}
            min={lower}
            max={maximum}
            value={[Math.max(lower, width)]}
            onValueChange={([next]) => adjust(next)}
          />
          <span className="block-width text-xs text-muted-foreground tabular-nums">
            {actual || "–"}px
          </span>
        </div>
        <div className="block-actions">
          <ToggleGroup
            type="single"
            aria-label="미리보기 너비"
            value={String(size)}
            onValueChange={(next) => {
              if (next) select(Number(next))
            }}
          >
            {sizes.map(({ label, width, icon: Icon }) => (
              <ToggleGroupItem
                key={width}
                value={String(width)}
                aria-label={label}
                aria-description={width ? width + "픽셀" : "사용 가능한 너비"}
                title={width ? label + " · " + width + "px" : label}
                className="size-9 min-w-0 px-0"
              >
                <Icon aria-hidden className="size-4" />
                <span className="block-preset-label">{label}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {(expanded || detached) && (
            <button
              type="button"
              className="block-tool"
              title="예제 초기화"
              aria-label="예제 초기화"
              onClick={() => setReset((count) => count + 1)}
            >
              <RotateCcw size={16} aria-hidden />
            </button>
          )}
          <span aria-live="polite" className="sr-only">
            {reset > 0 && <span key={reset}>예제를 초기화했어요.</span>}
          </span>
          {!detached && (
            <>
              <a
                className="block-tool"
                href={
                  "/block-preview/" +
                  item.slug.slice(6) +
                  (preview.size ? "?" + preview : "")
                }
                target="_blank"
                rel="noopener noreferrer"
                title="새 창에서 미리보기"
                aria-label="새 창에서 미리보기"
              >
                <ExternalLink size={16} aria-hidden />
              </a>
              <button
                type="button"
                ref={trigger}
                className="block-tool"
                onClick={() => expand(!expanded)}
                aria-label={expanded ? "확대 닫기" : "크게 보기"}
                title={expanded ? "확대 닫기" : "크게 보기"}
              >
                {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            </>
          )}
        </div>
      </div>
      <div className="block-viewport" ref={viewport}>
        <div
          className="block-resizer"
          style={{ width: width || "100%" }}
          data-fixed={size !== 0}
        >
          <div
            className="block-canvas"
            ref={canvas}
            data-width={size || "auto"}
            data-ui-demo={item.slug}
            data-detail="true"
          >
            <PreviewFrame slug={item.slug} detail>
              <BlockView key={revision + reset} item={item} />
            </PreviewFrame>
          </div>
          <div
            aria-hidden
            className="block-grip"
            data-spaced={available - actual >= 48}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return
              event.currentTarget.setPointerCapture(event.pointerId)
              drag.current = { x: event.clientX, width: actual }
              setResizing(true)
            }}
            onPointerMove={(event) => {
              if (
                !drag.current ||
                !event.currentTarget.hasPointerCapture(event.pointerId)
              )
                return
              const { x, width: initial } = drag.current
              // A centered canvas moves both edges until it fills the viewport.
              const delta = event.clientX - x
              const edge = Math.max(0, (available - initial) / 2)
              adjust(
                Math.min(
                  available,
                  Math.round(initial + delta + Math.min(delta, edge))
                )
              )
            }}
            onLostPointerCapture={() => {
              drag.current = null
            }}
          />
        </div>
      </div>
    </section>
  )
}

export function BlockLinks({ usage }: { usage: Usage[] }) {
  const controls = usedComponents(usage)
  if (!controls.length) return null
  return (
    <nav
      aria-label="사용한 컴포넌트"
      className="flex flex-wrap items-center gap-2 py-1"
    >
      <span className="me-1 text-[13px] font-medium text-muted-foreground">
        사용한 컴포넌트
      </span>
      {controls.map((item) => (
        <Link
          key={item.slug}
          className="showcase-sample-link bg-muted/70"
          prefetch={false}
          href={detailPath("components", item.slug)}
        >
          {item.name}
          <ArrowUpRight size={13} aria-hidden />
        </Link>
      ))}
    </nav>
  )
}
