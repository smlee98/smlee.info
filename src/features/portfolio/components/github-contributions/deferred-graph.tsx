"use client"

import { lazy, use, useRef } from "react"
import { useInView } from "motion/react"

import type { Activity } from "@/registry/components/contribution-graph"

const GitHubContributionGraph = lazy(() => import("./graph"))

export function DeferredGraph({
  contributions,
}: {
  contributions: Promise<Activity[]>
}) {
  const ref = useRef<HTMLDivElement>(null)
  const nearViewport = useInView(ref, { once: true, margin: "600px" })
  const data = use(contributions)

  return (
    <div ref={ref}>
      {nearViewport ? (
        <GitHubContributionGraph data={data} />
      ) : (
        <GitHubContributionFallback>
          지난 365일 동안 GitHub 활동{" "}
          {data
            .reduce((sum, day) => sum + day.count, 0)
            .toLocaleString("ko-KR")}
          회
        </GitHubContributionFallback>
      )}
    </div>
  )
}

export function GitHubContributionFallback({
  children,
}: {
  children?: React.ReactNode
}) {
  return (
    <div className="flex h-52.5 items-center justify-center text-sm text-muted-foreground sm:h-45">
      {children}
    </div>
  )
}
