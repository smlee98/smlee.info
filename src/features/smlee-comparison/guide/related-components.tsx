import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { catalog, type ComponentId } from "@/config/component-menu"

import styles from "./related-components.module.css"
import type { TopicId } from "./topics"

export const relatedComponents = {
  tokens: ["button", "switch", "slider"],
  color: ["button", "badge", "alert"],
  typography: ["text-area", "number-value", "markdown"],
  icons: ["button", "toggle-button", "tooltip"],
  spacing: ["button", "checkbox", "fieldset"],
  layout: ["list-view", "table", "resizable"],
  radius: ["button", "card", "sheet"],
  surface: ["card", "popover", "modal"],
  "data-visualization": ["line-chart", "github-contributions", "number-value"],
  motion: ["toggle-button", "number-field", "streaming-text"],
  state: ["switch", "checkbox", "list-view"],
  glass: ["slider", "segment", "bottom-tab"],
  feedback: ["toast", "alert", "progress-bar"],
  validation: ["input", "date-picker", "drop-zone"],
  accessibility: ["slider", "command", "modal"],
  theme: ["button", "color-picker", "line-chart"],
  writing: ["empty-state", "alert", "input-otp"],
} as const satisfies Record<TopicId, readonly ComponentId[]>

export function RelatedComponents({ topic }: { topic: TopicId }) {
  return (
    <nav className={styles.related} aria-label="관련 컴포넌트">
      <h3>관련 컴포넌트</h3>
      <div className={styles.links}>
        {relatedComponents[topic].map((id) => (
          <Link key={id} href={catalog[id].href}>
            {catalog[id].title}
            <ArrowRight aria-hidden size={16} />
          </Link>
        ))}
      </div>
    </nav>
  )
}
