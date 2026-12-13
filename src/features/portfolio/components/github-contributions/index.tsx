import { Suspense } from "react"

import { getGitHubContributions } from "@/features/portfolio/data/github-contributions"

import { Panel } from "../panel"
import { DeferredGraph, GitHubContributionFallback } from "./deferred-graph"

export function GitHubContributions() {
  const contributions = getGitHubContributions()

  return (
    <Panel className="screen-line-top-none">
      <h2 className="sr-only">GitHub 활동</h2>

      <Suspense fallback={<GitHubContributionFallback />}>
        <DeferredGraph contributions={contributions} />
      </Suspense>

      <div className="h-px" />
    </Panel>
  )
}
