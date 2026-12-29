import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import catalog from "@/features/system/data/catalog.json"
import {
  examplesOf,
  ownerOf,
  owningBlock,
} from "@/features/system/data/example-groups"
import { numberExamples } from "@/features/system/data/samples"
import type { useGalleryNavigation } from "@/features/system/navigation/use-gallery-navigation"

type Href = ReturnType<typeof useGalleryNavigation>["href"]

export function ExampleLinks({ slug, href }: { slug: string; href: Href }) {
  // The numeric demos already have an inline picker and links in RelatedSamples.
  if (numberExamples.some((item) => item.slug === slug || item.owner === slug))
    return null
  const block = owningBlock(slug)
  if (block) {
    return (
      <Link
        className="showcase-sample-link"
        href={href(block.slug)}
        prefetch={false}
        scroll={false}
      >
        블록으로 · {block.title}
        <ArrowUpRight size={14} aria-hidden />
      </Link>
    )
  }

  const owner = ownerOf(slug)
  const parent = catalog.find((item) => item.slug === owner)
  const examples = examplesOf(owner ?? slug).filter(
    (item) => item.slug !== slug
  )
  if (parent) examples.unshift(parent)
  if (!examples.length) return null
  const label = slug.startsWith("block-") ? "구성 예제" : "다른 예제"
  return (
    <nav
      aria-label={label}
      className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1"
    >
      <span className="text-[13px] font-medium text-muted-foreground">
        {label}
      </span>
      {examples.map((item) => (
        <Link
          key={item.slug}
          lang="en"
          className="showcase-sample-link min-w-0 wrap-anywhere"
          href={href(item.slug)}
          prefetch={false}
          scroll={false}
        >
          {item.name}
          <ArrowUpRight size={14} aria-hidden />
        </Link>
      ))}
    </nav>
  )
}
