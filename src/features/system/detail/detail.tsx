import { Fragment, useState, type ReactNode } from "react"
import type { Route } from "next"
import { ArrowLeft, RotateCcw } from "lucide-react"

import { encodeDraft } from "@/features/playground/catalog"
import { DetailPlayground, useSettings } from "@/features/playground/controls"
import { collectionOf } from "@/features/system/data/collections"
import { RelatedBlocks } from "@/features/system/detail/related-blocks"
import { RelatedSamples } from "@/features/system/detail/related-samples"
import { swatches, type PreviewProps } from "@/features/system/gallery/model"
import { encodeSettings, options } from "@/features/system/gallery/options"
import { Settings } from "@/features/system/gallery/settings"
import { Resources } from "@/features/system/installation/resources"
import { ShareDetail } from "@/features/system/navigation/detail-navigation"
import { BlockStage } from "@/features/system/preview/block-preview"
import { Example } from "@/features/system/preview/example"

import { ExampleLinks } from "./example-links"

export function Detail({
  accent,
  reduce,
  shared,
  appearance,
  related,
  neighbors,
  href,
  item,
  back,
  values,
  change,
}: PreviewProps & {
  shared: string
  accent: string
  reduce: boolean
  back: () => void
  appearance: ReactNode
  related?: string[]
  neighbors: ReactNode
  href: (slug: string) => Route
}) {
  const [revision, reset] = useState(0)
  const family = collectionOf(item.slug)
  const heading =
    family && family.slug === item.slug
      ? family.name
      : item.block
        ? item.title
        : item.name
  const legacy = item.kind === "playground"
  const samples = <RelatedSamples slug={item.slug} />
  const state = useSettings(legacy ? item.slug : "", shared)
  const query = new URLSearchParams()
  const settings = legacy
    ? encodeDraft(item.slug, state.values)
    : encodeSettings(item.slug, values)
  if (settings) query.set("settings", settings)
  if (accent !== swatches[0]) query.set("accent", accent.slice(1))
  if (reduce) query.set("motion", "reduce")

  return (
    <article className="showcase-doc">
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <button type="button" className="showcase-doc-back" onClick={back}>
          <ArrowLeft size={16} aria-hidden="true" />
          목록으로
        </button>
        {appearance}
      </div>
      <header className="showcase-doc-heading flex items-center justify-between gap-2">
        <h1
          data-slot={legacy ? "doc-title" : undefined}
          id="component-heading"
          aria-label={heading}
          lang={item.block || !item.title ? undefined : "en"}
          tabIndex={-1}
          className="showcase-doc-title min-w-0 wrap-anywhere break-keep outline-none"
        >
          {item.block
            ? heading
            : (heading ?? item.name)
                .split(/(?<=[a-z])(?=[A-Z])/)
                .map((word, index) => (
                  <Fragment key={index}>
                    {index > 0 && <wbr />}
                    {word}
                  </Fragment>
                ))}
        </h1>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          {(item.block || item.title) && (
            <ShareDetail
              key={query.toString()}
              query={query.size ? "?" + query.toString() : ""}
              slug={item.slug}
              block={!!item.block}
            />
          )}
          <button
            type="button"
            className="showcase-reset"
            title="예제 초기화"
            onClick={() => {
              if (legacy) state.update()
              change({})
              reset((v) => v + 1)
            }}
          >
            <RotateCcw aria-hidden size={16} />
            <span className="max-sm:sr-only">예제 초기화</span>
          </button>
          <span aria-live="polite" className="sr-only">
            {revision > 0 && <span key={revision}>예제를 초기화했어요.</span>}
          </span>
        </div>
      </header>
      <ExampleLinks slug={item.slug} href={href} />
      {legacy ? (
        <DetailPlayground state={state} accent={accent}>
          {samples}
        </DetailPlayground>
      ) : (
        <>
          {item.block ? (
            <BlockStage
              accent={accent}
              reduce={reduce}
              item={item.block}
              revision={revision}
            />
          ) : (
            <section
              aria-label="미리보기"
              className="showcase-doc-stage"
              data-shape={item.frame ?? "wide"}
              data-ui-demo={item.slug}
              data-detail="true"
            >
              <p className="showcase-doc-stage-label" aria-hidden="true">
                미리보기
              </p>
              <Example
                key={revision}
                item={item}
                values={values}
                change={change}
                detail
              />
              {options[item.slug] && (
                <div className="showcase-doc-controls">
                  <span
                    className="showcase-doc-controls-title"
                    aria-hidden="true"
                  >
                    예제 설정
                  </span>
                  <Settings
                    slug={item.slug}
                    values={values}
                    change={change}
                    detail
                  />
                </div>
              )}
            </section>
          )}
          {samples}
          <Resources item={item} values={values} />
        </>
      )}
      <RelatedBlocks slugs={related} />
      {neighbors}
    </article>
  )
}
