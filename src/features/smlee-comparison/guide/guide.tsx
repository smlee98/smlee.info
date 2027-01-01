"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import type { Route } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Menu, X } from "lucide-react"

import { siteColorStyle } from "../color-tokens"
import styles from "./guide.module.css"
import { RelatedComponents } from "./related-components"
import { TopicArt } from "./topic-art"
import { base, documents, topics, type DocumentId } from "./topics"

type Document<T extends string> = {
  title: string
  href: Route<T>
  lead: string
  sections: readonly { id: string; title: string }[]
}
type NavigationProps<T extends string> = {
  root: { title: string; href: Route; label: string; lead: string }
  groups: readonly { title: string; items: readonly Document<T>[] }[]
  page?: Document<T>
}

function Contents({
  page,
  onNavigate,
}: {
  page: Pick<Document<string>, "title" | "sections">
  onNavigate?: () => void
}) {
  const { title, sections } = page
  const [active, setActive] = useState<string>(sections[0].id)

  useEffect(() => {
    const headings = sections.map(({ id }) => document.getElementById(id))
    const update = () => {
      const heading = headings.findLast(
        (item) =>
          item &&
          (item.getBoundingClientRect().top <= 120 ||
            (item.getBoundingClientRect().bottom <= window.innerHeight &&
              window.scrollY + window.innerHeight >=
                document.documentElement.scrollHeight - 1))
      )
      setActive(heading?.id ?? sections[0].id)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [sections])

  return (
    <nav aria-label={title + " 목차"} className={styles.contents}>
      {sections.map(({ id, title }) => (
        <a
          key={id}
          href={"#" + id}
          aria-current={active === id ? "location" : undefined}
          onClick={onNavigate}
        >
          {title}
        </a>
      ))}
    </nav>
  )
}

function Navigation<T extends string>({
  root,
  groups,
  page,
  close,
}: NavigationProps<T> & {
  close?: () => void
}) {
  return (
    <nav className={styles.navigation} aria-label={root.title}>
      <Link
        href={root.href}
        aria-current={page ? undefined : "page"}
        onClick={close}
      >
        {root.label}
      </Link>
      {groups.map((group) => (
        <div key={group.title}>
          {group.title && <p>{group.title}</p>}
          {group.items.map((item) => (
            <div key={item.href}>
              <Link<T>
                href={item.href}
                aria-current={page?.href === item.href ? "page" : undefined}
                onClick={close}
              >
                {item.title}
              </Link>
              {page?.href === item.href && (
                <Contents page={page} onNavigate={close} />
              )}
            </div>
          ))}
        </div>
      ))}
    </nav>
  )
}

function Neighbors<T extends string>({
  root,
  groups,
  page,
}: NavigationProps<T> & { page: Document<T> }) {
  const items = groups.flatMap((group) => group.items)
  const index = items.findIndex((item) => item.href === page.href)
  const previous = items[index - 1]
  const next = items[index + 1]
  return (
    <nav className={styles.neighbors} aria-label="이전 및 다음 문서">
      <Link<T> href={previous?.href ?? root.href}>
        <ArrowLeft size={18} aria-hidden />
        <span>{previous?.title ?? root.label}</span>
      </Link>
      <Link<T> href={next?.href ?? root.href}>
        <span>{next?.title ?? root.label}</span>
        <ArrowRight size={18} aria-hidden />
      </Link>
    </nav>
  )
}

export function DocumentShell<T extends string>({
  root,
  groups,
  page,
  children,
}: NavigationProps<T> & { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const sidebar = useRef<HTMLElement>(null)

  useEffect(() => {
    const panel = sidebar.current
    const current = panel?.querySelector('[aria-current="page"]')
    if (!panel || !current || !panel.clientHeight) return

    // Keep the active link in view without shifting the document or its anchor.
    const bounds = panel.getBoundingClientRect()
    const link = current.getBoundingClientRect()
    if (link.bottom > bounds.bottom) {
      panel.scrollTop += link.bottom - bounds.bottom + 8
    } else if (link.top < bounds.top) {
      panel.scrollTop += link.top - bounds.top - 8
    }
  }, [page?.href])

  function openMenu() {
    const panel = dialog.current
    if (!panel) return
    panel.showModal()
    panel
      .querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest" })
  }

  function close() {
    dialog.current?.close()
  }

  return (
    <div
      data-slot="layout-wide"
      className={styles.guide}
      style={siteColorStyle}
    >
      <aside ref={sidebar} className={styles.sidebar}>
        <Navigation<T> root={root} groups={groups} page={page} />
      </aside>
      <article className={styles.article} data-overview={!page || undefined}>
        <div className={styles.toolbar}>
          {page && <Link href={root.href}>{root.title}</Link>}
          <button
            type="button"
            aria-label={root.title + " 메뉴"}
            aria-haspopup="dialog"
            onClick={openMenu}
          >
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>
        <h1>{page?.title ?? root.title}</h1>
        <p className={styles.lead}>{page?.lead ?? root.lead}</p>
        {children}
        {page && <Neighbors<T> root={root} groups={groups} page={page} />}
      </article>
      {page && (
        <aside className={styles.outline}>
          <p>목차</p>
          <Contents page={page} />
        </aside>
      )}
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="guide-dialog-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
      >
        <div className={styles.panel}>
          <header>
            <h2 id="guide-dialog-title">{root.title}</h2>
            <button type="button" aria-label="닫기" onClick={close}>
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <Navigation<T>
            root={root}
            groups={groups}
            page={page}
            close={close}
          />
        </div>
      </dialog>
    </div>
  )
}

const guideRoot = {
  title: "디자인 기준",
  href: base,
  label: "개요",
  lead: "SMLEE의 색과 글자, 움직임을 살펴보고 화면에 어떻게 적용하는지 알아보세요.",
} as const
export const guideGroups = [
  { title: "", ids: ["tokens"] },
  {
    title: "시각 디자인",
    ids: [
      "color",
      "typography",
      "icons",
      "spacing",
      "layout",
      "radius",
      "surface",
      "data-visualization",
    ],
  },
  { title: "인터랙션", ids: ["motion", "state", "glass", "feedback"] },
  {
    title: "사용자 경험",
    ids: ["validation", "accessibility", "theme", "writing"],
  },
] satisfies { title: string; ids: DocumentId[] }[]

export function Guide({
  page,
  children,
}: {
  page?: DocumentId
  children?: ReactNode
}) {
  return (
    <DocumentShell<(typeof documents)[DocumentId]["href"]>
      root={guideRoot}
      groups={guideGroups.map(({ title, ids }) => ({
        title,
        items: ids.map((id) => documents[id]),
      }))}
      page={page && documents[page]}
    >
      {page ? (
        <>
          {children}
          <RelatedComponents topic={page} />
        </>
      ) : (
        <div className={styles.gallery}>
          {topics.map((id) => (
            <Link key={id} href={documents[id].href}>
              <span className={styles.art} aria-hidden="true">
                <TopicArt topic={id} />
              </span>
              <span>{documents[id].title}</span>
            </Link>
          ))}
        </div>
      )}
    </DocumentShell>
  )
}
