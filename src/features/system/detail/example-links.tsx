import Link from "next/link"

import { collectionOf } from "@/features/system/data/collections"
import { sourceOf } from "@/features/system/data/example-groups"
import type { useGalleryNavigation } from "@/features/system/navigation/use-gallery-navigation"

export function ExampleLinks({
  slug,
  href,
}: {
  slug: string
  href: ReturnType<typeof useGalleryNavigation>["href"]
}) {
  const group = collectionOf(slug)
  if (!group?.examples.length) return null
  return (
    <nav className="example-switcher" aria-label={group.name + " 예제"}>
      {[group.slug, ...group.examples].map((key) => {
        const source = sourceOf(key)
        const title =
          key === group.slug
            ? group.name
            : key.startsWith("block-")
              ? source.title
              : source.name
        return (
          <Link
            key={key}
            href={href(key)}
            scroll={false}
            prefetch={false}
            aria-current={key === slug ? "page" : undefined}
          >
            {title}
          </Link>
        )
      })}
    </nav>
  )
}
