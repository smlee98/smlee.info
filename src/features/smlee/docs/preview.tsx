"use client"

import { ActionButton } from "@/features/smlee/components/button"

import "./preview-styles"

import { Component, Suspense, type ReactNode } from "react"

import { getEntry } from "@/features/smlee/catalog"
import { previews } from "@/features/smlee/examples/loaders"

class PreviewBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <div role="alert" className="smlee-stack">
          <p>예제를 열지 못했어요.</p>
          <ActionButton
            variant="secondary"
            onClick={() => this.setState({ failed: false })}
          >
            다시 열기
          </ActionButton>
        </div>
      )
    return this.props.children
  }
}
export function Preview({ slug, effect }: { slug: string; effect?: string }) {
  const { owner } = getEntry(slug)
  const Example = previews[owner]
  return (
    <div
      data-preview={slug}
      data-effect={effect}
      style={{ containerType: "inline-size", minWidth: 0, width: "100%" }}
    >
      <PreviewBoundary key={effect ?? slug}>
        <Suspense
          fallback={
            <div className="smlee-caption smlee-muted" role="status">
              예제를 여는 중이에요.
            </div>
          }
        >
          <div data-ready={slug}>
            <Example sample={slug} effect={effect} />
          </div>
        </Suspense>
      </PreviewBoundary>
    </div>
  )
}
