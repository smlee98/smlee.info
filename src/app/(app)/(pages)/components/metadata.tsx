import type { Metadata } from "next"
import type { CollectionPage, WithContext } from "schema-dts"

import { JSON_LD_ID } from "@/config/json-ld"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl } from "@/lib/utils"
import { getComponentCollection } from "@/features/system/data/collection"
import {
  exhibitItems,
  exhibits,
  type Exhibit,
} from "@/features/system/data/showcase"

const description = "직접 써 보고, 마음에 들면 코드를 가져가세요."
export function sectionMetadata(id: Exhibit): Metadata {
  const { title, path, ready } = exhibits.find((entry) => entry.id === id)!
  const ogImage = `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`

  return {
    title,
    description,
    robots: ready ? undefined : { index: false },
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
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
}
export function SectionData({ id }: { id: Exhibit }) {
  const { title, path } = exhibits.find((entry) => entry.id === id)!
  const items =
    id === "components" ? getComponentCollection().items : exhibitItems(id)
  const data: WithContext<CollectionPage> = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": absoluteUrl(path),
    name: title,
    description,
    url: absoluteUrl(path),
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

  const crumbs = [
    { name: "홈", href: "/" },
    { name: "컴포넌트", href: "/components" },
  ]
  if (id !== "components") crumbs.push({ name: title, href: path })
  return (
    <>
      <JsonLdScript data={data} />
      <JsonLdScript data={jsonLdBreadcrumbList(crumbs)} />
    </>
  )
}
