"use client"

import {
  lazy,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
} from "react"
import Link from "next/link"
import {
  ArrowUpRight,
  Maximize2,
  Minimize2,
  Monitor,
  Scaling,
  Smartphone,
  Tablet,
} from "lucide-react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { usedComponents } from "./block-usage"
import { detailPath } from "./detail-path"
import { PreviewFrame } from "./preview"
import type { Block } from "./showcase"
import type { Usage } from "./usage"

const views: Record<Block["slug"], ComponentType> = {
  "block-public-profile": lazy(() => import("./blocks/public-profile")),
  "block-sign-up": lazy(() => import("./blocks/sign-up")),
  "block-reset-password": lazy(() => import("./blocks/reset-password")),
  "block-create-workspace": lazy(() => import("./blocks/create-workspace")),
  "block-invite-team": lazy(() => import("./blocks/invite-team")),
  "block-interests": lazy(() => import("./blocks/interests")),
  "block-checklist": lazy(() => import("./blocks/checklist")),
  "block-edit-profile": lazy(() => import("./blocks/edit-profile")),
  "block-profile-photo": lazy(() => import("./blocks/profile-photo")),
  "block-contacts": lazy(() => import("./blocks/contacts")),
  "block-verify-code": lazy(() => import("./blocks/verify-code")),
  "block-reauth": lazy(() => import("./blocks/reauth")),
  "block-appearance": lazy(() => import("./blocks/appearance")),
  "block-devices": lazy(() => import("./blocks/devices")),
  "block-integrations": lazy(() => import("./blocks/integrations")),
  "block-delete-workspace": lazy(() => import("./blocks/delete-workspace")),
  "block-sign-in": lazy(() => import("./blocks/sign-in")),
  "block-notifications": lazy(() => import("./blocks/notifications")),
  "block-analytics": lazy(() => import("./blocks/analytics")),
  "block-members": lazy(() => import("./blocks/members")),
  "block-composer": lazy(() => import("./blocks/composer")),
  "block-execution": lazy(() => import("./blocks/execution")),
  "block-invoices": lazy(() => import("./blocks/invoices")),
  "block-usage-limit": lazy(() => import("./blocks/usage-limit")),
  "block-first-record": lazy(() => import("./blocks/first-record")),
  "block-save-conflict": lazy(() => import("./blocks/save-conflict")),
  "block-service-status": lazy(() => import("./blocks/service-status")),
  "block-feedback": lazy(() => import("./blocks/feedback")),
  "block-plans": lazy(() => import("./blocks/plans")),
  "block-payment-methods": lazy(() => import("./blocks/payment-methods")),
  "block-answer-comparison": lazy(() => import("./blocks/answer-comparison")),
  "block-draft-review": lazy(() => import("./blocks/draft-review")),
  "block-voice-query": lazy(() => import("./blocks/voice-query")),
  "block-schedule": lazy(() => import("./blocks/schedule")),
  "block-tasks": lazy(() => import("./blocks/tasks")),
  "block-task-board": lazy(() => import("./blocks/task-board")),
  "block-file-explorer": lazy(() => import("./blocks/file-explorer")),
  "block-notes": lazy(() => import("./blocks/notes")),
  "block-inbox": lazy(() => import("./blocks/inbox")),
  "block-comments": lazy(() => import("./blocks/comments")),
  "block-conversations": lazy(() => import("./blocks/conversations")),
  "block-sharing": lazy(() => import("./blocks/sharing")),
  "block-cited-answer": lazy(() => import("./blocks/cited-answer")),
  "block-tool-history": lazy(() => import("./blocks/tool-history")),
  "block-funnel": lazy(() => import("./blocks/funnel")),
  "block-comparison": lazy(() => import("./blocks/comparison")),
  "block-booking": lazy(() => import("./blocks/booking")),
  "block-address": lazy(() => import("./blocks/address")),
  "block-application": lazy(() => import("./blocks/application")),
  "block-file-submit": lazy(() => import("./blocks/file-submit")),
  "block-conditions": lazy(() => import("./blocks/conditions")),
  "block-records": lazy(() => import("./blocks/records")),
  "block-saved-filters": lazy(() => import("./blocks/saved-filters")),
  "block-history": lazy(() => import("./blocks/history")),
  "block-import-data": lazy(() => import("./blocks/import-data")),
  "block-goal": lazy(() => import("./blocks/goal")),
  "block-acquisition": lazy(() => import("./blocks/acquisition")),
  "block-sidebar": lazy(() => import("./blocks/sidebar")),
  "block-workspace-switcher": lazy(() => import("./blocks/workspace-switcher")),
  "block-quick-command": lazy(() => import("./blocks/quick-command")),
  "block-breadcrumbs": lazy(() => import("./blocks/breadcrumbs")),
  "block-section-nav": lazy(() => import("./blocks/section-nav")),
}

export function BlockView({ item }: { item: Block }) {
  const View = views[item.slug]
  return <View />
}

const sizes = [
  { label: "자동 맞춤", width: 0, icon: Scaling },
  { label: "데스크톱", width: 1024, icon: Monitor },
  { label: "태블릿", width: 768, icon: Tablet },
  { label: "모바일", width: 375, icon: Smartphone },
]

// Keep one mounted example across viewport changes and enlargement. Portals
// for menus and dialogs remain in the document, above the enlarged surface.
export function BlockStage({
  item,
  revision,
}: {
  item: Block
  revision: number
}) {
  const [size, resize] = useState(0)
  const [expanded, expand] = useState(false)
  const root = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const wasExpanded = useRef(false)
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
      role={expanded ? "dialog" : "region"}
      aria-modal={expanded || undefined}
    >
      <div className="block-tools">
        <span className="hidden text-sm font-medium sm:inline">
          {expanded ? item.title : "미리보기"}
        </span>
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-live="polite"
            className="hidden text-xs text-muted-foreground tabular-nums sm:inline"
          >
            {size ? size + "px" : null}
          </span>
          <ToggleGroup
            type="single"
            aria-label="미리보기 너비"
            value={String(size)}
            onValueChange={(next) => {
              if (next) {
                resize(Number(next))
                if (viewport.current) viewport.current.scrollLeft = 0
              }
            }}
          >
            {sizes.map(({ label, width, icon: Icon }) => (
              <ToggleGroupItem
                key={width}
                value={String(width)}
                aria-label={label}
                title={width ? label + " · " + width + "px" : label}
                className="size-9 min-w-0 px-0"
              >
                <Icon aria-hidden className="size-4" />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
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
      </div>
      <div className="block-viewport" ref={viewport}>
        <div
          className="block-canvas"
          style={{ width: size || "100%" }}
          data-width={size || "auto"}
          data-ui-demo={item.slug}
          data-detail="true"
        >
          <PreviewFrame slug={item.slug} detail>
            <BlockView key={revision} item={item} />
          </PreviewFrame>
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
