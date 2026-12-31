"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import {
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  LockKeyhole,
} from "lucide-react"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"

import styles from "./collections.module.css"

type Node = {
  id: string
  parent: string | null
  name: string
  folder?: boolean
  restricted?: boolean
  content?: string
}

type FileTreeProps = {
  nodes: Node[]
  expanded: string[]
  onExpand: (ids: string[]) => void
  selected: string
  onSelect: (id: string) => void
  mode?: "open" | "choose"
  compact?: boolean
}

export function FileTree({
  nodes,
  expanded,
  onExpand,
  selected,
  onSelect,
  mode = "open",
  compact = false,
}: FileTreeProps) {
  const prefix = useId()
  const [focused, setFocused] = useState<string>()
  const rows = useRef(new Map<string, HTMLLIElement>())
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const children = new Map<string | null, Node[]>()
  for (const node of nodes) {
    const siblings = children.get(node.parent) ?? []
    siblings.push(node)
    children.set(node.parent, siblings)
  }
  const visible: Node[] = []
  function walk(parent: string | null) {
    for (const node of children.get(parent) ?? []) {
      visible.push(node)
      if (!node.restricted && expanded.includes(node.id)) walk(node.id)
    }
  }
  walk(null)
  const target =
    visible.find((node) => node.id === focused) ??
    visible.find((node) => node.id === selected) ??
    visible[0]
  const current = byId.get(selected)
  const path: string[] = []
  for (
    let item = current;
    item;
    item =
      item.parent && path.length < nodes.length
        ? byId.get(item.parent)
        : undefined
  ) {
    path.unshift(item.name)
  }
  function toggle(node: Node) {
    if (node.restricted) return
    if (node.folder || children.has(node.id)) {
      onExpand(
        expanded.includes(node.id)
          ? expanded.filter((id) => id !== node.id)
          : [...expanded, node.id]
      )
    } else {
      onSelect(node.id)
    }
  }
  function navigate(event: KeyboardEvent<HTMLLIElement>, node: Node) {
    if (
      event.target !== event.currentTarget ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey
    )
      return
    const position = visible.indexOf(node)
    let next: Node | undefined
    switch (event.key) {
      case "ArrowDown":
        next = visible[position + 1]
        break
      case "ArrowUp":
        next = visible[position - 1]
        break
      case "Home":
        next = visible[0]
        break
      case "End":
        next = visible.at(-1)
        break
      case "ArrowRight":
        if (!node.restricted && (node.folder || children.has(node.id))) {
          if (expanded.includes(node.id)) next = children.get(node.id)?.[0]
          else toggle(node)
        }
        break
      case "ArrowLeft":
        if (expanded.includes(node.id) && !node.restricted) toggle(node)
        else next = node.parent ? byId.get(node.parent) : undefined
        break
      case "Enter":
      case " ":
        if (!event.repeat) toggle(node)
        break
      default:
        return
    }
    event.preventDefault()
    if (next) rows.current.get(next.id)?.focus()
  }
  function renderNodes(parent: string | null, level: number) {
    return (children.get(parent) ?? []).map((node) => {
      const folder = !!node.folder || children.has(node.id)
      const open = folder && expanded.includes(node.id) && !node.restricted
      const Icon = node.restricted
        ? LockKeyhole
        : open
          ? FolderOpen
          : folder
            ? Folder
            : FileText
      const nameId = prefix + "-" + node.id
      return (
        <CollapsiblePrimitive.Root
          key={node.id}
          asChild
          open={open}
          disabled={node.restricted}
        >
          <li
            ref={(element) => {
              if (element) rows.current.set(node.id, element)
              else rows.current.delete(node.id)
            }}
            role="treeitem"
            aria-level={level}
            aria-labelledby={nameId}
            aria-expanded={folder && !node.restricted ? open : undefined}
            aria-disabled={node.restricted || undefined}
            aria-selected={
              !folder && !node.restricted ? node.id === selected : undefined
            }
            tabIndex={target === node ? 0 : -1}
            data-slot="file-tree-item"
            onFocus={(event) => {
              if (event.target === event.currentTarget) setFocused(node.id)
            }}
            onKeyDown={(event) => navigate(event, node)}
          >
            <div
              className={styles.node}
              onClick={(event) => {
                event.currentTarget.parentElement?.focus()
                toggle(node)
              }}
            >
              {folder && !node.restricted && (
                <ChevronRight className={styles.arrow} size={16} aria-hidden />
              )}
              <Icon className={styles.fileIcon} size={18} aria-hidden />
              <span id={nameId}>
                {node.name}
                {node.restricted && <small>접근 제한</small>}
                {folder && !node.restricted && !children.has(node.id) && (
                  <small>비어 있음</small>
                )}
              </span>
            </div>
            {open && children.has(node.id) && (
              <CollapsiblePrimitive.Content asChild>
                <ul role="group" className={styles.branch}>
                  {renderNodes(node.id, level + 1)}
                </ul>
              </CollapsiblePrimitive.Content>
            )}
          </li>
        </CollapsiblePrimitive.Root>
      )
    })
  }
  return (
    <div data-slot="file-tree" className={styles.tree} data-compact={compact}>
      <ul role="tree" aria-label="파일 탐색">
        {renderNodes(null, 1)}
      </ul>
      {!compact && (
        <div className={styles.path} role="status">
          {current ? (
            <>
              <strong>{path.join(" / ")}</strong>
              {mode === "open" && current.content && (
                <span>{current.content}</span>
              )}
            </>
          ) : (
            "파일을 선택해 주세요."
          )}
        </div>
      )}
    </div>
  )
}
