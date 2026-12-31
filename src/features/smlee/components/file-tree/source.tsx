// Adapted from src/components/ui/collapsible.tsx
"use client"

import { ChevronRight, FileText, Folder } from "lucide-react"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { FileTreeProps } from "./props"

import "./style.css"

function Collapsible(
  props: React.ComponentProps<typeof CollapsiblePrimitive.Root>
) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

function CollapsibleTrigger(
  props: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>
) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      data-slot="collapsible-trigger"
      {...props}
    />
  )
}

function CollapsibleContent(
  props: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>
) {
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      {...props}
    />
  )
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger }

export function FileTree({
  nodes,
  expanded,
  selected,
  onExpand,
  onSelect,
}: FileTreeProps) {
  const rows: { id: string; folder: boolean }[] = []
  function branch(parent: string | null, depth: number): React.ReactNode {
    return nodes
      .filter((node) => node.parent === parent)
      .map((node) => {
        const folder = nodes.some((x) => x.parent === node.id)
        rows.push({ id: node.id, folder })
        const props = {
          role: "treeitem",
          "aria-level": depth,
          "aria-selected": selected === node.id,
          style: { paddingLeft: (depth - 1) * 14 + 8 },
        }
        if (!folder)
          return (
            <ControlButton
              variant="plain"
              key={node.id}
              {...props}
              onClick={() => onSelect(node.id)}
            >
              <FileText size={18} />
              {node.name}
            </ControlButton>
          )
        const open = expanded.includes(node.id)
        return (
          <Collapsible
            key={node.id}
            role="none"
            open={open}
            onOpenChange={() => toggle(node.id)}
          >
            <CollapsibleTrigger {...props}>
              <ChevronRight size={16} />
              <Folder size={18} />
              {node.name}
            </CollapsibleTrigger>
            <CollapsibleContent role="group">
              {open && branch(node.id, depth + 1)}
            </CollapsibleContent>
          </Collapsible>
        )
      })
  }
  const path: string[] = []
  let item = nodes.find((x) => x.id === selected)
  while (item && path.length < nodes.length) {
    path.unshift(item.name)
    const parent = item.parent
    item = nodes.find((x) => x.id === parent)
  }
  function toggle(id: string) {
    onExpand(
      expanded.includes(id)
        ? expanded.filter((x) => x !== id)
        : [...expanded, id]
    )
  }
  return (
    <div className="smlee-file-tree">
      <div
        role="tree"
        aria-label="자료"
        onKeyDown={(e) => {
          const buttons = [
              ...e.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
            ],
            i = buttons.indexOf(document.activeElement as HTMLButtonElement),
            row = rows[i]
          if (!row) return
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault()
            buttons[i + (e.key === "ArrowDown" ? 1 : -1)]?.focus()
          }
          if (e.key === "ArrowRight" && row.folder) {
            if (expanded.includes(row.id)) buttons[i + 1]?.focus()
            else toggle(row.id)
          }
          if (e.key === "ArrowLeft") {
            if (row.folder && expanded.includes(row.id)) toggle(row.id)
            else
              buttons[
                rows.findIndex(
                  (x) => x.id === nodes.find((n) => n.id === row.id)?.parent
                )
              ]?.focus()
          }
        }}
      >
        {branch(null, 1)}
      </div>
      <output>{path.join(" / ")}</output>
    </div>
  )
}
