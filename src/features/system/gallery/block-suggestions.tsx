import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import type { matchingBlocks } from "@/features/system/data/example-groups"
import type { useGalleryNavigation } from "@/features/system/navigation/use-gallery-navigation"
import { SearchLabel } from "@/features/system/search/search-label"

export function BlockSuggestions({
  hits,
  query,
  navigation,
}: {
  hits: ReturnType<typeof matchingBlocks>
  query: string
  navigation: Pick<ReturnType<typeof useGalleryNavigation>, "href" | "open">
}) {
  return (
    <nav className="mb-5 grid gap-2" aria-label="블록에서 찾기">
      {hits.map(({ block, examples }) => (
        <div key={block.slug} data-block-suggestion={block.slug}>
          <Link
            href={navigation.href(examples[0].slug)}
            prefetch={false}
            scroll={false}
            onNavigate={(event) => navigation.open(event, examples[0].slug)}
            className="showcase-caption items-center bg-muted/60 px-4 py-3"
          >
            <span className="min-w-0 wrap-anywhere break-keep">
              <span lang="en">
                <SearchLabel
                  text={examples.map((item) => item.name).join(" · ")}
                  query={query}
                />
              </span>
              <span className="ms-2 text-sm font-normal text-muted-foreground">
                {block.title} 블록에서 보기
              </span>
            </span>
            <ArrowUpRight size={16} aria-hidden className="shrink-0" />
          </Link>
        </div>
      ))}
    </nav>
  )
}
