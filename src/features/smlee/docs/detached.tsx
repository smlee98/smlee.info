"use client"

import { useSearchParams } from "next/navigation"

import { Environment } from "./environment"
import { Preview } from "./preview"

export function Detached({ slug }: { slug: string }) {
  const params = useSearchParams()
  return (
    <Environment params={params}>
      <main
        style={{
          padding: "clamp(14px,4vw,48px)",
          background: "var(--smlee-surface-base)",
          minHeight: "100dvh",
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <Preview slug={slug} />
        </div>
      </main>
    </Environment>
  )
}
