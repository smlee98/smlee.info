import { Suspense } from "react"
import type { Metadata } from "next"
import type { CollectionPage, WithContext } from "schema-dts"

import { JSON_LD_ID } from "@/config/json-ld"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { getComponentCollection } from "@/features/system/collection"
import { SystemGallery } from "@/features/system/gallery"

const title = "컴포넌트"
const description = "직접 써 보고, 마음에 들면 코드를 가져가세요."

const ogImage = `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/components",
  },
  openGraph: {
    url: "/components",
    type: "website",
    images: {
      url: ogImage,
      width: 1200,
      height: 630,
      alt: title,
    },
  },
  twitter: {
    card: "summary_large_image",
    images: [ogImage],
  },
}

function getCollectionPageJsonLd(
  items: { name: string; href: string }[]
): WithContext<CollectionPage> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": absoluteUrl("/components"),
    name: title,
    description,
    url: absoluteUrl("/components"),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: absoluteUrl(item.href),
      })),
    },
    isPartOf: { "@id": JSON_LD_ID.website },
  }
}

export default function Page() {
  const { entries, items } = getComponentCollection()
  return (
    <>
      <JsonLdScript data={getCollectionPageJsonLd(items)} />
      <JsonLdScript
        data={jsonLdBreadcrumbList([
          { name: "홈", href: "/" },
          { name: title, href: "/components" },
        ])}
      />
      <div data-slot="layout-wide" className="px-4 pb-14 sm:px-7">
        <h1 className="mb-6 text-[28px] leading-tight font-bold tracking-[-0.04em] sm:text-[32px]">
          컴포넌트
        </h1>
        <Suspense
          fallback={
            <div
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
            >
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-56 rounded-2xl" />
              ))}
            </div>
          }
        >
          <SystemGallery entries={entries} />
        </Suspense>
      </div>
    </>
  )
}
