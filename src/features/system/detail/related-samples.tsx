"use client"

import { Suspense, useId, useState } from "react"
import type { Route } from "next"
import Link from "next/link"
import { getRegistryItemUrl } from "@/utils/registry"
import { ArrowUpRight, ChevronDown } from "lucide-react"

import { examplesOf } from "@/features/system/data/example-groups"
import {
  numberExamples,
  promoted,
  samples,
} from "@/features/system/data/samples"
import { examples } from "@/features/system/examples"
import { CopyAction } from "@/features/system/installation/example-panel"
import { detailPath } from "@/features/system/navigation/detail-path"
import { scenarios } from "@/features/system/scenarios"

const flows: Record<string, [string, string]> = {
  input: ["scenario-account", "비밀번호 표시와 숨기기"],
  button: ["scenario-save", "저장 대기와 실패 처리"],
  "chat-conversation": ["scenario-assistant", "응답 중지와 다시 시도"],
  drawer: ["scenario-preferences", "알림 설정과 저장"],
  "area-chart": ["scenario-dashboard", "프로젝트별 변화"],
}

const documents: Record<string, string> = {
  "bookmark-button": "BookmarkButton",
  "thinking-indicator": "ThinkingIndicator",
  "number-roll": "NumberRoll",
}

function componentHref(slug: string) {
  if (Object.hasOwn(scenarios, slug))
    return ("/components?component=" + slug) as Route
  return detailPath("components", slug)
}

// The scenario mounts after the URL has changed. Resolve the fragment when
// its link arrives, without delaying or taking focus on normal detail visits.
function revealFragment(node: HTMLAnchorElement | null) {
  if (!node || location.hash !== "#" + node.id) return
  node.focus({ preventScroll: true })
  node.parentElement?.scrollIntoView({ block: "center", behavior: "instant" })
}

export function sampleLink(
  id: string,
  title: (slug: string) => string | undefined
) {
  const item = samples.find((row) => row.id === id)
  if (!item) return null
  const name = title(item.slug) ?? documents[item.slug]
  return (
    <Link
      ref={revealFragment}
      id={"sample-" + id}
      data-sample-link={id}
      className="showcase-sample-link justify-self-start"
      href={componentHref(item.slug)}
      prefetch={false}
      aria-label={item.label + " 예제의 " + name + " 상세 보기"}
    >
      {name}
      <ArrowUpRight aria-hidden size={14} />
    </Link>
  )
}

type Sample = (typeof samples)[number]

function NumericPreview({ slug }: { slug: string }) {
  const View = examples[slug]
  return <View />
}

function SamplePreview({ scenario, id }: Sample) {
  const View = scenarios[scenario].view
  return <View sample={id} />
}

function SampleCode({ title, code }: { title: string; code: string }) {
  return (
    <div className="min-w-0">
      <div className="showcase-doc-panel-header">
        <span className="text-sm font-medium">{title}</span>
        <CopyAction text={code} label={title + " 복사"} />
      </div>
      <pre className="showcase-doc-snippet" tabIndex={0}>
        {code}
      </pre>
    </div>
  )
}

function SampleSource({ scenario, id, label }: Sample) {
  const command =
    "npx shadcn@latest add " + getRegistryItemUrl("demo-" + scenario)
  const code =
    'import Examples from "@/components/examples/' +
    scenario +
    '"\n\nexport default function Example() {\n  return <Examples sample="' +
    id +
    '" />\n}'
  return (
    <details className="showcase-doc-panel mt-2 min-w-0">
      <summary className="showcase-doc-summary cursor-pointer px-4 text-sm font-medium">
        {label} 사용하기
      </summary>
      <SampleCode title="예제 설치 명령" code={command} />
      <SampleCode title="예제 코드" code={code} />
    </details>
  )
}

function CollectionLink({ scenario, id }: Sample) {
  return (
    <Link
      className="showcase-sample-link"
      prefetch={false}
      href={("/components?component=" + scenario + "#sample-" + id) as Route}
    >
      {scenarios[scenario].name}에서 비교하기
      <ArrowUpRight aria-hidden size={14} />
    </Link>
  )
}

export function RelatedSamples({
  slug,
  href,
}: {
  slug: string
  href: (slug: string) => Route
}) {
  const list = samples.filter((item) => item.slug === slug)
  const [selected, select] = useState("")
  const panel = useId()
  const numeric = numberExamples.find((row) => row.owner === slug)
  const parent = numberExamples.find((row) => row.slug === slug)?.owner
  const showNumeric = Boolean(numeric && selected === numeric.slug)
  const active = list.find((item) => item.id === selected)
  const flow = flows[slug]
  const other =
    parent ??
    (slug === "number-roll"
      ? "number-value"
      : slug === "number-value"
        ? "number-roll"
        : null)
  if (!list.length && !flow && !other && !numeric) return null
  const primary = promoted.has(slug) ? list[0] : undefined
  return (
    <aside aria-label="관련 예제" className="showcase-samples">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="me-1 text-[13px] font-medium text-muted-foreground">
          관련 예제
        </span>
        {primary ? (
          <CollectionLink {...primary} />
        ) : (
          list.map(({ id, label }) => (
            <button
              type="button"
              className="showcase-sample-toggle"
              data-sample-toggle={id}
              key={id}
              aria-expanded={selected === id}
              aria-controls={panel}
              onClick={() => select(selected === id ? "" : id)}
            >
              {label}
              <ChevronDown size={13} aria-hidden />
            </button>
          ))
        )}
        {numeric && (
          <button
            type="button"
            className="showcase-sample-toggle"
            data-numeric={numeric.slug}
            aria-expanded={showNumeric}
            aria-controls={panel}
            onClick={() => select(showNumeric ? "" : numeric.slug)}
          >
            {numeric.label}
            <ChevronDown size={13} aria-hidden />
          </button>
        )}
        {flow && (
          <Link
            prefetch={false}
            className="showcase-sample-link"
            href={componentHref(flow[0])}
          >
            {flow[1]}
            <ArrowUpRight size={14} aria-hidden />
          </Link>
        )}
        {other && (
          <Link
            prefetch={false}
            className="showcase-sample-link"
            href={parent ? href(other) : componentHref(other)}
          >
            {other === "number-roll" ? "NumberRoll" : "NumberValue"}
            <ArrowUpRight size={14} aria-hidden />
          </Link>
        )}
      </div>
      <div
        id={panel}
        hidden={!active && !showNumeric}
        className="showcase-sample-preview"
      >
        {numeric && showNumeric && (
          <div className="grid justify-items-center gap-4 pt-4">
            <Suspense fallback={<p role="status">예제를 불러오는 중…</p>}>
              <NumericPreview slug={numeric.slug} />
            </Suspense>
            <Link
              prefetch={false}
              className="showcase-sample-link"
              href={href(numeric.slug)}
            >
              {examplesOf(slug)[0].name}
              <ArrowUpRight size={14} aria-hidden />
            </Link>
          </div>
        )}
        {active && (
          <>
            <div className="mx-auto w-full max-w-80">
              <Suspense fallback={<p role="status">예제를 불러오는 중…</p>}>
                <SamplePreview key={active.id} {...active} />
              </Suspense>
            </div>
            <SampleSource key={active.id} {...active} />
            <div className="mt-2 flex justify-center">
              <CollectionLink {...active} />
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
