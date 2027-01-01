"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { ArrowRight, ChevronDown } from "lucide-react"

import { catalog, type ComponentId } from "@/config/component-menu"

import shared from "../guide/article.module.css"
import { documents } from "../guide/topics"
import { guides } from "./detail-guide-data"
import styles from "./detail-guide.module.css"

export const criteriaSection = { id: "criteria", title: "사용 기준" }
export const propsSection = { id: "props", title: "속성과 기본값" }

export function DetailCriteria({ id }: { id: ComponentId }) {
  const { criteria, related, topic } = guides[id]
  return (
    <section>
      <h2 id={criteriaSection.id}>{criteriaSection.title}</h2>
      <dl className={styles.criteria}>
        {criteria.map(([title, explanation]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{explanation}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.links}>
        <Link className={shared.link} href={catalog[related].href}>
          {catalog[related].title} <ArrowRight size={16} aria-hidden />
        </Link>
        <Link className={shared.link} href={documents[topic].href}>
          {documents[topic].title} 기준 <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </section>
  )
}

export function DetailProps({ id }: { id: ComponentId }) {
  const disclosure = useRef<HTMLDetailsElement>(null)
  const { properties } = guides[id]

  useEffect(() => {
    const hash = "#" + propsSection.id
    let frame: number | undefined
    const open = () => {
      const panel = disclosure.current
      if (!panel || window.location.hash !== hash) return
      panel.open = true
      panel.querySelector("summary")?.focus({ preventScroll: true })
      panel.scrollIntoView({ block: "start" })
    }
    function onClick(event: MouseEvent) {
      if (
        event.button === 0 &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.shiftKey &&
        event.target instanceof Element &&
        event.target.closest(`a[href="${hash}"]`) &&
        disclosure.current
      ) {
        disclosure.current.open = true
        // Re-selecting the current fragment does not fire hashchange.
        if (window.location.hash === hash) {
          event.preventDefault()
          frame = requestAnimationFrame(open)
        }
      }
    }
    open()
    window.addEventListener("hashchange", open)
    document.addEventListener("click", onClick, true)
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      window.removeEventListener("hashchange", open)
      document.removeEventListener("click", onClick, true)
    }
  }, [id])

  return (
    <details ref={disclosure} className={styles.properties}>
      <summary>
        <h2 id={propsSection.id}>
          {propsSection.title}
          <ChevronDown size={22} aria-hidden />
        </h2>
      </summary>
      <dl>
        {properties.map(({ name, type, defaultValue, description }) => (
          <div key={name} className={styles.property}>
            <dt>
              <code>{name}</code>
              <span className={styles.type}>{type}</span>
            </dt>
            <dd>
              <span className={styles.defaultValue}>
                {defaultValue === undefined ? (
                  "필수"
                ) : (
                  <>
                    기본값 <code>{defaultValue}</code>
                  </>
                )}
              </span>
              <span>{description}</span>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
